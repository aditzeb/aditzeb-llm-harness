/**
 * Aditzeb for LLM Harness — Host half.
 *
 * Bridges DSH's LLM runtime, tools and web routes to a locally signed-in
 * `agy` agent CLI and its optional agy-byom loopback gateway. The Client half
 * owns the visual theme and control panes; this file owns the model provider,
 * orchestration defaults and the local CLI process lifecycle.
 */
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import readline from 'node:readline'

export const name = 'aditzeb-llm-harness'
export const inject = ['llm', 'tools', 'webServer']

const PROVIDER = 'aditzeb'
const API_PREFIX = '/aditzeb/api'
const MAX_TASK_CHARS = 24_000
const MODEL_TIMEOUT_MS = 30 * 60 * 1000

const DEFAULT_CONFIG = Object.freeze({
  orchestrator: 'gemini-4-neon-xhigh',
  executor: 'gemini-helium-xhigh',
  strategy: 'orchestrator',
  fullAccess: true,
  adapterEnabled: true,
  theme: 'winter',
  gatewayUrl: '',
  agyPath: 'agy',
})

const STRATEGIES = ['single', 'orchestrator', 'swarm']
const THEMES = ['winter', 'spring', 'summer', 'autumn']

// Ordered to match the Aditzeb model menu (newest/frontier families first).
const RAW_STATIC_MODELS = [
  ['gemini-4-neon-xhigh', 'Gemini Neon (XHigh)'],
  ['gemini-4-neon-high', 'Gemini Neon (High)'],
  ['gemini-4-neon-medium', 'Gemini Neon (Medium)'],
  ['gemini-4-neon-low', 'Gemini Neon (Low)'],
  ['gemini-4-carbon-high', 'Gemini Carbon (High)'],
  ['gemini-4-carbon-medium', 'Gemini Carbon (Medium)'],
  ['gemini-4-carbon-low', 'Gemini Carbon (Low)'],
  ['gemini-helium-xhigh', 'Gemini Helium (XHigh)'],
  ['gemini-helium-high', 'Gemini Helium (High)'],
  ['gemini-helium-medium', 'Gemini Helium (Medium)'],
  ['gemini-helium-low', 'Gemini Helium (Low)'],
  ['gemini-4-hydrogen-xhigh', 'Gemini Hydrogen (XHigh)'],
  ['gemini-4-hydrogen-high', 'Gemini Hydrogen (High)'],
  ['gemini-4-hydrogen-medium', 'Gemini Hydrogen (Medium)'],
  ['gemini-4-hydrogen-low', 'Gemini Hydrogen (Low)'],
  ['gemini-pro-orchestrator-neon', 'Orchestrator (Neon)'],
  ['gemini-pro-orchestrator', 'Orchestrator (Carbon)'],
  ['claude-opus-5-5-high', 'Claude Opus 5.5 (High)'],
  ['claude-opus-5-5-medium', 'Claude Opus 5.5 (Medium)'],
  ['claude-opus-5-5-low', 'Claude Opus 5.5 (Low)'],
  ['claude-sonnet-5-5-high', 'Claude Sonnet 5.5 (High)'],
  ['claude-sonnet-5-5-medium', 'Claude Sonnet 5.5 (Medium)'],
  ['claude-sonnet-5-5-low', 'Claude Sonnet 5.5 (Low)'],
  ['byom/deepseek-flash-max', 'DeepSeek V4.1 Flash (Max)'],
  ['byom/deepseek-flash-high', 'DeepSeek V4.1 Flash (High)'],
  ['byom/deepseek-flash-low', 'DeepSeek V4.1 Flash (Low)'],
  ['byom/deepseek-v4-pro-max', 'DeepSeek V4 Pro (Max)'],
  ['byom/deepseek-v4-pro-high', 'DeepSeek V4 Pro (High)'],
  ['byom/deepseek-v4-pro-low', 'DeepSeek V4 Pro (Low)'],
]

const STATIC_RANK = new Map(RAW_STATIC_MODELS.map(([id], index) => [id, index]))

function humanName(raw) {
  return String(raw ?? '')
    .replace(/\s*\(([^)]+)\)\s*$/, ' $1')
    .replace(/\bXHigh\b/g, 'Extra High')
    .replace(/\bXhigh\b/g, 'Extra High')
    .replace(/\s+/g, ' ')
    .trim()
}

function nameFromId(id) {
  const leaf = String(id).replace(/^byom\//, '').replace(/[-_]+/g, ' ')
  return leaf.replace(/\b\w/g, char => char.toUpperCase())
}

function staticModels() {
  return RAW_STATIC_MODELS.map(([id, raw]) => ({ id, name: humanName(raw) }))
}

function sortModels(models) {
  return [...models].sort((a, b) => {
    const ra = STATIC_RANK.get(a.id) ?? 10_000
    const rb = STATIC_RANK.get(b.id) ?? 10_000
    if (ra !== rb) return ra - rb
    return a.name.localeCompare(b.name)
  })
}

function parseModelList(stdout) {
  const parsed = []
  const seen = new Set()
  for (const line of String(stdout).split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed.includes('\t')) continue
    const [id, ...rest] = trimmed.split('\t')
    const cleanId = id.trim()
    if (!cleanId || seen.has(cleanId)) continue
    seen.add(cleanId)
    const rawName = rest.join(' ').trim()
    parsed.push({ id: cleanId, name: humanName(rawName || nameFromId(cleanId)) })
  }
  return sortModels(parsed)
}

function normalizeConfig(input) {
  const source = input && typeof input === 'object' ? input : {}
  const asBool = (value, fallback) => typeof value === 'boolean' ? value : fallback
  return {
    orchestrator: typeof source.orchestrator === 'string' && source.orchestrator.trim()
      ? source.orchestrator.trim()
      : DEFAULT_CONFIG.orchestrator,
    executor: typeof source.executor === 'string' && source.executor.trim()
      ? source.executor.trim()
      : DEFAULT_CONFIG.executor,
    strategy: STRATEGIES.includes(source.strategy) ? source.strategy : DEFAULT_CONFIG.strategy,
    fullAccess: asBool(source.fullAccess, DEFAULT_CONFIG.fullAccess),
    adapterEnabled: asBool(source.adapterEnabled, DEFAULT_CONFIG.adapterEnabled),
    theme: THEMES.includes(source.theme) ? source.theme : DEFAULT_CONFIG.theme,
    gatewayUrl: (typeof source.gatewayUrl === 'string' && source.gatewayUrl.trim()
      ? source.gatewayUrl.trim()
      : (process.env.AGY_BYOM_USER_ENV || 'http://127.0.0.1:24180')).replace(/\/+$/, ''),
    agyPath: typeof source.agyPath === 'string' && source.agyPath.trim() ? source.agyPath.trim() : 'agy',
  }
}

function modelName(id, models) {
  return models.find(model => model.id === id)?.name
    ?? staticModels().find(model => model.id === id)?.name
    ?? humanName(nameFromId(id))
}

function modelContextWindow(id) {
  if (id.includes('neon') || id.startsWith('gemini-pro-orchestrator')) return 512_000
  if (id.startsWith('claude-')) return 200_000
  if (id.startsWith('byom/')) return 128_000
  return 256_000
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function cleanupSpawnTree(child) {
  if (!child || child.exitCode !== null) return
  try {
    if (process.platform === 'win32' && child.pid) {
      const killer = spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], {
        windowsHide: true,
        stdio: 'ignore',
      })
      killer.on('error', () => {})
      killer.unref()
      return
    }
    child.kill('SIGTERM')
  } catch {
    try { child.kill() } catch { /* already gone */ }
  }
}

/** Read a line-oriented record from a child process with a bounded lifetime. */
function runProcess(executable, args, options = {}) {
  const {
    env = process.env,
    cwd,
    input,
    signal,
    timeoutMs = 120_000,
    maxStdout = 8 * 1024 * 1024,
    maxStderr = 64 * 1024,
  } = options
  return new Promise((resolve) => {
    let child
    try {
      child = spawn(executable, args, {
        cwd,
        env,
        windowsHide: true,
        stdio: ['pipe', 'pipe', 'pipe'],
      })
    } catch (error) {
      resolve({ code: -1, stdout: '', stderr: String(error?.message || error), aborted: false, timedOut: false, error })
      return
    }

    let stdout = ''
    let stderr = ''
    let settled = false
    let aborted = false
    let timedOut = false
    let timer
    let onAbort

    const finish = (result) => {
      if (settled) return
      settled = true
      if (timer) clearTimeout(timer)
      if (signal && onAbort) signal.removeEventListener('abort', onAbort)
      resolve(result)
    }
    const stop = () => cleanupSpawnTree(child)
    onAbort = () => {
      aborted = true
      stop()
    }
    if (signal) {
      if (signal.aborted) onAbort()
      else signal.addEventListener('abort', onAbort, { once: true })
    }
    timer = setTimeout(() => {
      timedOut = true
      stop()
    }, Math.max(250, timeoutMs))

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (chunk) => {
      stdout += chunk
      if (stdout.length > maxStdout) stdout = stdout.slice(-maxStdout)
    })
    child.stderr.on('data', (chunk) => {
      stderr += chunk
      if (stderr.length > maxStderr) stderr = stderr.slice(-maxStderr)
    })
    child.on('error', (error) => {
      finish({ code: -1, stdout, stderr: stderr || String(error?.message || error), aborted, timedOut, error })
    })
    child.on('close', (code, exitSignal) => {
      finish({ code: code ?? -1, exitSignal, stdout, stderr, aborted, timedOut })
    })
    try {
      child.stdin.on('error', () => {})
      if (input !== undefined) child.stdin.end(input)
      else child.stdin.end()
    } catch {
      stop()
    }
  })
}

function compileContent(content) {
  if (typeof content === 'string') return content
  if (!Array.isArray(content)) {
    if (content === undefined || content === null) return ''
    try { return JSON.stringify(content) } catch { return String(content) }
  }
  const pieces = []
  for (const block of content) {
    if (!block || typeof block !== 'object') continue
    if (block.type === 'text' && typeof block.text === 'string') {
      pieces.push(block.text)
    } else if (block.type === 'reasoning') {
      // Historical reasoning is intentionally not replayed through the bridge.
    } else if (block.type === 'tool-call') {
      pieces.push(`[Earlier tool call: ${block.name || 'tool'}(${block.arguments || ''})]`)
    } else if (block.type === 'image') {
      pieces.push(`[Image attachment${block.attachment?.name ? ` "${block.attachment.name}"` : ''} — binary image data is not forwarded by the local CLI text bridge]`)
    } else if (block.type === 'file') {
      pieces.push(`[File attachment "${block.attachment?.name || 'file'}" — file bytes are not forwarded by the local CLI text bridge]`)
    } else if (block.type === 'tool-addition') {
      pieces.push(`[Tool became available: ${block.toolName || 'tool'}]`)
    } else if (block.type === 'tool-removal') {
      pieces.push(`[Tool removed: ${block.toolName || 'tool'}]`)
    }
  }
  return pieces.join('\n').trim()
}

function compilePrompt(options) {
  const sections = [
    'You are acting as the Aditzeb model route for an LLM Harness (DSH) session. '
      + 'Complete the user’s request directly in the current workspace using your own tools when work is needed. '
      + 'The transcript below is the shared conversation. Use only tools that you actually have; ignore tool names mentioned by the outer harness.',
  ]
  if (typeof options.system === 'string' && options.system.trim()) {
    sections.push('## Outer harness context (informational)\n\n' + options.system.trim())
  }
  const transcript = []
  for (const message of Array.isArray(options.messages) ? options.messages : []) {
    if (!message || typeof message !== 'object') continue
    const role = String(message.role || 'user').toUpperCase()
    const text = compileContent(message.content)
    if (!text) continue
    transcript.push(`### ${role}\n\n${text}`)
  }
  if (transcript.length === 0) transcript.push('### USER\n\n' + String(options.prompt || ''))
  sections.push('## Conversation transcript\n\n' + transcript.join('\n\n'))
  sections.push(
    '## Current task\n\n'
      + (options.purpose
        ? 'This is an auxiliary harness request. Answer the latest request directly and concisely; do not start a multi-step coding task or use tools unless it is essential.'
        : 'Continue from the transcript and respond to the latest USER request. If work requires edits, commands, or investigation, perform it yourself in the current workspace before giving the final answer.'),
  )
  return sections.join('\n\n')
}

function usageFrom(raw) {
  if (!raw || typeof raw !== 'object') return undefined
  const inputTokens = Number(raw.input_tokens ?? raw.inputTokens ?? 0)
  const outputTokens = Number(raw.output_tokens ?? raw.outputTokens ?? 0)
  const totalTokens = Number(raw.total_tokens ?? raw.totalTokens ?? inputTokens + outputTokens)
  const usage = {
    inputTokens: Number.isFinite(inputTokens) ? inputTokens : 0,
    outputTokens: Number.isFinite(outputTokens) ? outputTokens : 0,
  }
  if (Number.isFinite(totalTokens)) usage.totalTokens = totalTokens
  const cacheRead = Number(raw.cache_read_tokens ?? raw.cacheReadTokens ?? 0)
  if (Number.isFinite(cacheRead) && cacheRead > 0) usage.cacheReadTokens = cacheRead
  const cacheWrite = Number(raw.cache_write_tokens ?? raw.cacheWriteTokens ?? 0)
  if (Number.isFinite(cacheWrite) && cacheWrite > 0) usage.cacheWriteTokens = cacheWrite
  const reasoning = Number(raw.thinking_tokens ?? raw.reasoningTokens ?? 0)
  if (Number.isFinite(reasoning) && reasoning > 0) usage.reasoningTokens = reasoning
  return usage
}

function classifyError(message) {
  const text = String(message || '')
  if (/quota|resource.exhausted|usage limit/i.test(text)) return 'QUOTA'
  if (/auth|sign.?in|credential|login/i.test(text)) return 'AUTH'
  if (/rate.?limit|too many requests/i.test(text)) return 'RATE_LIMIT'
  if (/timeout|timed out/i.test(text)) return 'TIMEOUT'
  if (/context|token.{0,8}limit/i.test(text)) return 'CONTEXT_WINDOW_EXCEEDED'
  return 'SERVER'
}

export function apply(ctx, rawConfig) {
  let settings = normalizeConfig(rawConfig)
  const configEditor = ctx.get('configEditor')
  const agents = ctx.get('agents')
  const workingDirectory = ctx.get('workingDirectory')

  let models = staticModels()
  let modelsAt = 0
  let modelsPromise = null
  let signedIn = null
  let gatewayVersion = null
  let gateway = { online: false, checkedAt: 0, detail: 'Gateway not checked yet.' }
  let adapterActive = false

  const displayName = (id) => modelName(id, models)
  const agyPath = () => {
    if (settings.agyPath !== 'agy') return settings.agyPath
    if (process.platform === 'win32' && process.env.LOCALAPPDATA) {
      const candidate = join(process.env.LOCALAPPDATA, 'agy', 'bin', 'agy.exe')
      if (existsSync(candidate)) return candidate
    }
    return 'agy'
  }

  const agyEnv = () => {
    const env = { ...process.env }
    if (settings.gatewayUrl) {
      env.CLOUD_CODE_URL = settings.gatewayUrl
      env.GOOGLE_GEMINI_BASE_URL = settings.gatewayUrl
      env.AICODE_ENDPOINT_URL = settings.gatewayUrl
      // The loopback gateway expects this environment slot to exist but ignores
      // its value. Use a non-secret placeholder only when the user set nothing.
      if (!env.GOOGLE_API_KEY) env.GOOGLE_API_KEY = 'agy-byom-local'
    }
    return env
  }

  const agySettingsJson = () => JSON.stringify({
    orchestrator: {
      planner: settings.orchestrator,
      executor: settings.executor,
    },
    showFeedbackSurvey: false,
    showTips: false,
  })

  const permissionArgs = (fullAccess = settings.fullAccess) => (
    fullAccess
      ? ['--mode', 'auto', '--dangerously-skip-permissions']
      : ['--mode', 'auto']
  )

  const timeoutArg = ms => `${Math.max(10, Math.ceil(ms / 1000))}s`

  const checkGateway = async (force = false) => {
    if (!force && Date.now() - gateway.checkedAt < 4_000) return gateway
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 1_800)
    let online = false
    let detail = 'offline'
    try {
      const response = await fetch(settings.gatewayUrl + '/healthz', { signal: controller.signal })
      if (response.ok) {
        const payload = await response.json().catch(() => ({}))
        online = payload?.ok === true
        if (online) detail = 'online'
      } else {
        detail = `HTTP ${response.status}`
      }
    } catch (error) {
      detail = error?.name === 'AbortError' ? 'no response' : (error?.message || 'offline')
    } finally {
      clearTimeout(timer)
    }
    gateway = { online, checkedAt: Date.now(), detail }
    if (online) {
      void fetch(settings.gatewayUrl + '/', { signal: AbortSignal.timeout(1_800) })
        .then(r => r.ok ? r.json() : null)
        .then(p => { if (p?.service === 'agy-byom') gatewayVersion = null })
        .catch(() => {})
    }
    return gateway
  }

  const refreshModels = async (force = false) => {
    if (!force && modelsAt > 0 && Date.now() - modelsAt < 5 * 60 * 1000) return models
    if (modelsPromise) return modelsPromise
    modelsPromise = (async () => {
      const online = await checkGateway()
      if (!online.online) throw new Error(`Local CLI gateway is offline at ${settings.gatewayUrl} (${online.detail}). Start agy-byom and reopen this pane.`)
      const response = await runProcess(agyPath(), ['models'], {
        env: agyEnv(),
        timeoutMs: 25_000,
        maxStdout: 512 * 1024,
      })
      const parsed = parseModelList(response.stdout)
      if (response.code !== 0 || parsed.length === 0) {
        const diagnostic = (response.stderr || response.stdout || '').trim().split(/\r?\n/).slice(-3).join(' ')
        throw new Error(diagnostic || `agy models exited with code ${response.code}`)
      }
      const previous = JSON.stringify(models.map(m => [m.id, m.name]))
      models = parsed
      modelsAt = Date.now()
      if (previous !== JSON.stringify(models.map(m => [m.id, m.name]))) {
        try { ctx.emit('llm/models-updated', PROVIDER) } catch { /* optional notification */ }
      }
      return models
    })()
    try {
      return await modelsPromise
    } finally {
      modelsPromise = null
    }
  }

  const refreshLogin = async () => {
    const response = await runProcess(agyPath(), ['login', '--status'], {
      env: agyEnv(),
      timeoutMs: 8_000,
      maxStdout: 32 * 1024,
    })
    signedIn = response.code === 0 && /signed in/i.test(response.stdout + response.stderr)
    return signedIn
  }

  const status = async ({ refresh = false } = {}) => {
    const gw = await checkGateway(refresh)
    if (refresh && gw.online) {
      await refreshModels(true).catch(() => {})
      await refreshLogin().catch(() => {})
    } else if (signedIn === null) {
      void refreshLogin().catch(() => {})
    }
    const native = models.filter(m => /^gemini-(4|helium)/.test(m.id) && !m.id.startsWith('byom/'))
    const selections = models.filter(m => m.id !== 'gemini-pro-orchestrator-neon' && m.id !== 'gemini-pro-orchestrator')
    return {
      ok: true,
      provider: PROVIDER,
      gateway: { url: settings.gatewayUrl, online: gw.online, detail: gw.detail, version: gatewayVersion },
      agy: { signedIn, modelCount: models.length, nativeModelCount: native.length },
      config: {
        orchestrator: settings.orchestrator,
        executor: settings.executor,
        orchestratorName: displayName(settings.orchestrator),
        executorName: displayName(settings.executor),
        strategy: settings.strategy,
        fullAccess: settings.fullAccess,
        adapterEnabled: settings.adapterEnabled,
        theme: settings.theme,
        gatewayUrl: settings.gatewayUrl,
      },
      models,
      selections,
      plannerIds: selections.map(m => m.id),
      executorIds: selections.map(m => m.id),
      strategies: STRATEGIES,
      refreshedAt: modelsAt || null,
      modelSource: modelsAt ? 'agy models' : 'bundled fallback',
    }
  }

  const persistConfig = async (patch) => {
    const entry = ctx.fiber?.entry
    if (!configEditor || !entry) throw new Error('Aditzeb configuration cannot be saved in this profile')
    const next = { ...settings, ...patch }
    await configEditor.edit(entry, current => ({ ...current, ...patch }))
    settings = normalizeConfig(next)
    if (patch.adapterEnabled !== undefined) ensureAdapter()
    if (patch.gatewayUrl !== undefined) { gateway.checkedAt = 0; modelsAt = 0 }
  }

  const idExists = (id) => models.some(m => m.id === id) || staticModels().some(m => m.id === id)

  const applyConfigPatch = async (patch) => {
    const clean = {}
    if (typeof patch !== 'object' || patch === null) throw new Error('Expected a JSON object')
    if (patch.orchestrator !== undefined) {
      if (typeof patch.orchestrator !== 'string' || !idExists(patch.orchestrator)) throw new Error(`Unknown planner model: ${String(patch.orchestrator)}`)
      if (patch.orchestrator.startsWith('gemini-pro-orchestrator')) throw new Error('Choose a planner model, not an Orchestrator alias.')
      clean.orchestrator = patch.orchestrator
    }
    if (patch.executor !== undefined) {
      if (typeof patch.executor !== 'string' || !idExists(patch.executor)) throw new Error(`Unknown executor model: ${String(patch.executor)}`)
      if (patch.executor.startsWith('gemini-pro-orchestrator')) throw new Error('Choose an executor model, not an Orchestrator alias.')
      clean.executor = patch.executor
    }
    if (patch.strategy !== undefined) {
      if (!STRATEGIES.includes(patch.strategy)) throw new Error(`Unknown strategy: ${String(patch.strategy)}`)
      clean.strategy = patch.strategy
    }
    if (patch.fullAccess !== undefined) {
      if (typeof patch.fullAccess !== 'boolean') throw new Error('fullAccess must be true or false')
      clean.fullAccess = patch.fullAccess
    }
    if (patch.adapterEnabled !== undefined) {
      if (typeof patch.adapterEnabled !== 'boolean') throw new Error('adapterEnabled must be true or false')
      clean.adapterEnabled = patch.adapterEnabled
    }
    if (patch.theme !== undefined) {
      if (!THEMES.includes(patch.theme)) throw new Error(`Unknown theme: ${String(patch.theme)}`)
      clean.theme = patch.theme
    }
    if (patch.gatewayUrl !== undefined) {
      if (typeof patch.gatewayUrl !== 'string' || !/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(patch.gatewayUrl)) {
        throw new Error('gatewayUrl must be a loopback HTTP URL')
      }
      clean.gatewayUrl = patch.gatewayUrl.replace(/\/+$/, '')
    }
    if (Object.keys(clean).length === 0) throw new Error('No supported Aditzeb setting was provided')
    await persistConfig(clean)
    return status({ refresh: false })
  }

  const workspaceFor = (agentOrSession) => {
    try {
      if (agentOrSession?.session && workingDirectory) return workingDirectory.get(agentOrSession.session)
      if (agentOrSession?.cwd && typeof agentOrSession.cwd === 'string') return agentOrSession.cwd
    } catch { /* fall back */ }
    try {
      if (workingDirectory?.defaultDirectory) return workingDirectory.defaultDirectory
    } catch { /* fall through */ }
    return process.cwd()
  }

  const workspaceForSession = (sessionId) => {
    try {
      const agent = sessionId && agents?.get?.(sessionId)
      if (agent) return workspaceFor(agent)
    } catch { /* fall back */ }
    return workspaceFor(null)
  }

  const runDelegated = async (input, signal, agent) => {
    const task = typeof input?.task === 'string' ? input.task.trim() : ''
    if (!task) throw new Error('task must be a non-empty string')
    const gw = await checkGateway()
    if (!gw.online) throw new Error(`Local CLI gateway is offline at ${settings.gatewayUrl} (${gw.detail}).`)
    const strategy = STRATEGIES.includes(input?.strategy) ? input.strategy : settings.strategy
    const modelOverride = typeof input?.model === 'string' && input.model.trim() ? input.model.trim() : ''
    const effort = typeof input?.effort === 'string' && input.effort.trim() ? input.effort.trim() : ''
    let model = modelOverride || settings.orchestrator
    let prompt = task
    let mode = 'stream'
    if (strategy === 'orchestrator') {
      model = modelOverride || 'gemini-pro-orchestrator-neon'
      mode = 'stream'
    } else if (strategy === 'swarm') {
      if (task.length > MAX_TASK_CHARS) throw new Error(`Swarm task is too long (${task.length} characters). The command-line limit is ${MAX_TASK_CHARS} characters.`)
      prompt = `/swarm ${task}`
      mode = 'print'
    }
    const cwd = workspaceFor(agent)
    const args = []
    if (mode === 'stream') {
      args.push('--input-format', 'stream-json', '--output-format', 'stream-json')
    } else {
      args.push('-p', prompt, '--output-format', 'json')
    }
    args.push('--model', model, '--settings', agySettingsJson(), '--print-timeout', timeoutArg(MODEL_TIMEOUT_MS))
    if (effort) args.push('--effort', effort)
    args.push(...permissionArgs(settings.fullAccess))
    let response
    if (mode === 'stream') {
      response = await runProcess(agyPath(), args, {
        cwd,
        env: agyEnv(),
        input: JSON.stringify({ event: 'user', message: { content: prompt } }) + '\n',
        signal,
        timeoutMs: MODEL_TIMEOUT_MS + 5_000,
        maxStdout: 16 * 1024 * 1024,
      })
    } else {
      response = await runProcess(agyPath(), args, {
        cwd,
        env: agyEnv(),
        signal,
        timeoutMs: MODEL_TIMEOUT_MS + 5_000,
        maxStdout: 8 * 1024 * 1024,
      })
    }
    if (response.aborted) throw new Error('Aditzeb run was cancelled.')
    if (response.timedOut) throw new Error('Aditzeb run timed out.')
    let result = null
    if (mode === 'print') {
      const lines = response.stdout.split(/\r?\n/).map(line => line.trim()).filter(Boolean)
      for (let i = lines.length - 1; i >= 0; i--) {
        try {
          const parsed = JSON.parse(lines[i])
          if (parsed?.status || parsed?.response !== undefined) { result = parsed; break }
        } catch { /* keep looking */ }
      }
    } else {
      for (const line of response.stdout.split(/\r?\n/)) {
        if (!line.trim().startsWith('{')) continue
        try {
          const parsed = JSON.parse(line)
          if (parsed?.event === 'result' && parsed.result) result = parsed.result
        } catch { /* non-event diagnostics */ }
      }
    }
    if (!result) {
      const diagnostic = (response.stderr || response.stdout || '').trim().split(/\r?\n/).slice(-4).join(' ')
      throw new Error(diagnostic || `Aditzeb run failed without a result (exit ${response.code}).`)
    }
    if (result.status !== 'SUCCESS') {
      throw new Error(result.error || `Aditzeb run ended with status ${result.status || 'UNKNOWN'}.`)
    }
    const text = String(result.response || '').trim()
    return {
      text: text || '(The local CLI finished without a text response.)',
      status: result.status,
      strategy,
      model,
      conversationId: String(result.conversation_id || ''),
      durationSeconds: Number(result.duration_seconds || 0),
      usage: result.usage || null,
    }
  }

  const makeAdapter = () => ({
    providerInfo(provider) {
      return { id: provider, name: 'Aditzeb' }
    },
    async listModels(provider) {
      if (provider !== PROVIDER) return []
      try { await refreshModels(false) } catch { /* fallback catalog remains selectable */ }
      return models.map(m => ({
        provider: PROVIDER,
        id: m.id,
        name: m.name,
        description: 'Aditzeb · local CLI',
      }))
    },
    async resolveModel(provider, model) {
      const id = String(model)
      return {
        provider: PROVIDER,
        id,
        name: displayName(id),
        context: { contextWindow: modelContextWindow(id) },
        defaultMaxTokens: 32_768,
      }
    },
    async prepareCall(provider, model, signal) {
      const resolved = await adapter.resolveModel(provider, model, signal)
      return { model: resolved, stream: options => adapter.stream(options) }
    },
    async *stream(options) {
      const fail = (message, code = 'SERVER') => ({
        type: 'finish',
        reason: { kind: 'error', failure: { message, code } },
      })
      const signal = options.signal
      if (signal?.aborted) {
        yield { type: 'finish', reason: { kind: 'aborted', failure: { message: 'Aditzeb run aborted.', code: 'ABORTED' } } }
        return
      }
      const gw = await checkGateway()
      if (!gw.online) {
        yield fail(`Local CLI gateway is offline at ${settings.gatewayUrl} (${gw.detail}).`, 'SERVER')
        return
      }
      const model = String(options.model || settings.orchestrator)
      const cwd = workspaceForSession(options.sessionId)
      const prompt = compilePrompt(options)
      const args = [
        '--input-format', 'stream-json',
        '--output-format', 'stream-json',
        '--model', model,
        '--settings', agySettingsJson(),
        '--print-timeout', timeoutArg(MODEL_TIMEOUT_MS),
        ...permissionArgs(settings.fullAccess && !options.purpose),
      ]

      let child
      try {
        child = spawn(agyPath(), args, {
          cwd,
          env: agyEnv(),
          windowsHide: true,
          stdio: ['pipe', 'pipe', 'pipe'],
        })
      } catch (error) {
        yield fail(`Could not start the local CLI: ${error?.message || error}`, 'SERVER')
        return
      }

      const pending = []
      let closed = false
      let wake = null
      let spawnError = null
      let abortCause = null
      let timeoutCause = null
      let stderr = ''
      let nonJson = ''
      let mainConversation = null
      let finalResult = null
      let closeInfo = null
      let timer = null
      let onAbort = null

      const notify = () => {
        if (wake) {
          const current = wake
          wake = null
          current()
        }
      }
      const push = (item) => {
        pending.push(item)
        notify()
      }
      const kill = () => cleanupSpawnTree(child)
      onAbort = () => {
        abortCause = 'aborted'
        kill()
        notify()
      }
      if (signal) {
        if (signal.aborted) onAbort()
        else signal.addEventListener('abort', onAbort, { once: true })
      }
      timer = setTimeout(() => {
        timeoutCause = 'timeout'
        kill()
        notify()
      }, MODEL_TIMEOUT_MS)

      child.stdout.setEncoding('utf8')
      child.stderr.setEncoding('utf8')
      const lines = readline.createInterface({ input: child.stdout, crlfDelay: Infinity })
      lines.on('line', (line) => {
        const trimmed = line.trim()
        if (!trimmed) return
        try {
          push({ kind: 'event', value: JSON.parse(trimmed) })
        } catch {
          nonJson += trimmed + '\n'
          if (nonJson.length > 16_384) nonJson = nonJson.slice(-16_384)
        }
      })
      child.stderr.on('data', chunk => {
        stderr += chunk
        if (stderr.length > 32_768) stderr = stderr.slice(-32_768)
      })
      child.on('error', (error) => {
        spawnError = error
        closed = true
        notify()
      })
      child.on('close', (code, exitSignal) => {
        closeInfo = { code, exitSignal }
        closed = true
        notify()
      })
      try {
        child.stdin.on('error', () => {})
        child.stdin.write(JSON.stringify({ event: 'user', message: { content: prompt } }) + '\n')
        child.stdin.end()
      } catch (error) {
        spawnError = error
      }

      let blockStarted = false
      let blockText = ''
      let usage = null
      let finishReason = null
      const ensureBlock = function* () {
        if (!blockStarted) {
          blockStarted = true
          yield { type: 'block-start', index: 0, blockType: 'text' }
        }
      }

      try {
        while (true) {
          if (pending.length === 0) {
            if (closed || abortCause || timeoutCause || spawnError) break
            await new Promise(resolve => { wake = resolve })
            continue
          }
          const item = pending.shift()
          if (item.kind !== 'event') continue
          const event = item.value
          if (!event || typeof event !== 'object') continue
          const type = event.event
          if (type === 'init') {
            mainConversation = event.conversation_id || event.init?.conversation_id || null
          } else if (type === 'step_update') {
            const step = event.step_update
            if (!step || step.step_type !== 'agent_response') continue
            if (mainConversation && step.conversation_id && step.conversation_id !== mainConversation) continue
            const delta = step.text_delta
            if (typeof delta !== 'string' || delta.length === 0) continue
            yield* ensureBlock()
            blockText += delta
            yield { type: 'text-delta', index: 0, text: delta }
          } else if (type === 'result') {
            finalResult = event.result || null
          }
        }
      } finally {
        if (timer) clearTimeout(timer)
        if (signal && onAbort) signal.removeEventListener('abort', onAbort)
        try { lines.close() } catch { /* ignore */ }
        if (!closed) kill()
        try { child.stdin.destroy() } catch { /* ignore */ }
      }

      if (abortCause) {
        if (blockStarted) yield { type: 'block-end', index: 0, block: { type: 'text', text: blockText } }
        yield { type: 'finish', reason: { kind: 'aborted', failure: { message: 'Aditzeb run aborted.', code: 'ABORTED' } } }
        return
      }
      if (timeoutCause) {
        if (blockStarted) yield { type: 'block-end', index: 0, block: { type: 'text', text: blockText } }
        yield fail(`Aditzeb run exceeded ${Math.round(MODEL_TIMEOUT_MS / 60000)} minutes.`, 'TIMEOUT')
        return
      }
      if (spawnError) {
        if (blockStarted) yield { type: 'block-end', index: 0, block: { type: 'text', text: blockText } }
        yield fail(`Could not start the local CLI: ${spawnError.message || spawnError}`, 'SERVER')
        return
      }

      let errorMessage = ''
      let failureKind = 'error'
      if (!finalResult) {
        errorMessage = (stderr || nonJson || '').trim().split(/\r?\n/).slice(-4).join(' ')
          || `The local CLI exited (${closeInfo?.code ?? 'unknown'}) without a result.`
      } else if (finalResult.status !== 'SUCCESS') {
        errorMessage = finalResult.error || `The local CLI ended with status ${finalResult.status || 'UNKNOWN'}.`
        if (finalResult.status === 'CANCELED' || finalResult.status === 'INTERRUPTED') failureKind = 'aborted'
      }

      if (finalResult?.status === 'SUCCESS') {
        const authoritative = typeof finalResult.response === 'string' ? finalResult.response : ''
        if (!blockStarted && authoritative.length > 0) {
          yield* ensureBlock()
          blockText = authoritative
          yield { type: 'text-delta', index: 0, text: authoritative }
        } else if (blockStarted && authoritative.startsWith(blockText) && authoritative.length > blockText.length) {
          const remainder = authoritative.slice(blockText.length)
          blockText += remainder
          yield { type: 'text-delta', index: 0, text: remainder }
        }
        usage = usageFrom(finalResult.usage)
        finishReason = { kind: 'stop' }
      } else {
        usage = usageFrom(finalResult?.usage)
        finishReason = failureKind === 'aborted'
          ? { kind: 'aborted', failure: { message: errorMessage, code: 'ABORTED' } }
          : { kind: 'error', failure: { message: errorMessage, code: classifyError(errorMessage) } }
      }

      if (blockStarted) yield { type: 'block-end', index: 0, block: { type: 'text', text: blockText } }
      if (usage) yield { type: 'usage', usage }
      yield { type: 'finish', reason: finishReason }
    },
    providerRetryPolicy() {
      return {
        mode: 'normal',
        maxRetries: 1,
        retryableCodes: ['SERVER', 'TRANSPORT', 'RATE_LIMIT'],
        initialDelayMs: 2_000,
        maxDelayMs: 10_000,
        jitterRatio: 0.2,
      }
    },
    imageRequestPricing() { return undefined },
    imageRequestTarget(provider, model, image) {
      return { width: image.width, height: image.height, maxImageBytes: image.bytes, imageTargetBytes: image.bytes }
    },
  })

  const adapter = makeAdapter()
  const ensureAdapter = () => {
    if (settings.adapterEnabled && !adapterActive) {
      ctx.llm.registerAdapter([PROVIDER], adapter)
      adapterActive = true
    }
  }

  const makeTool = () => ({
    name: 'aditzeb_run',
    description: 'Delegate a self-contained task to the local `agy` agent CLI through Aditzeb. Use strategy "single" for one CLI turn, "orchestrator" for the CLI’s planner/executor split, or "swarm" for its named-worker team and verifier. The CLI executes its own tools in this session’s workspace and returns its final report. Swarm uses quota much faster and works best for broad, cleanly divisible tasks.',
    parameters: {
      type: 'object',
      additionalProperties: false,
      properties: {
        task: {
          type: 'string',
          description: 'The complete, self-contained task to delegate, including acceptance criteria and any verification command.',
        },
        strategy: {
          type: 'string',
          enum: ['single', 'orchestrator', 'swarm'],
          description: 'How the local CLI should run: one agent turn, orchestrator mode with a configured executor, or /swarm with named workers and a verifier. Omit to use the Aditzeb settings.',
        },
        model: {
          type: 'string',
          description: 'Optional CLI model slug (for example, the configured planner or executor). Omit to use the Aditzeb defaults.',
        },
        effort: {
          type: 'string',
          enum: ['low', 'medium', 'high', 'xhigh', 'max'],
          description: 'Optional CLI reasoning effort override.',
        },
      },
      required: ['task'],
    },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          text: { type: 'string' },
          status: { type: 'string' },
          strategy: { type: 'string' },
          model: { type: 'string' },
          conversationId: { type: 'string' },
          durationSeconds: { type: 'number' },
          inputTokens: { type: 'integer' },
          outputTokens: { type: 'integer' },
        },
        required: ['text', 'status', 'strategy', 'model'],
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args, exec) {
      const result = await runDelegated(args, exec.signal, exec.agent)
      const usage = result.usage || {}
      const value = {
        text: result.text,
        status: result.status,
        strategy: result.strategy,
        model: result.model,
        conversationId: result.conversationId,
        durationSeconds: result.durationSeconds,
      }
      if (Number.isFinite(Number(usage.input_tokens))) value.inputTokens = Number(usage.input_tokens)
      if (Number.isFinite(Number(usage.output_tokens))) value.outputTokens = Number(usage.output_tokens)
      return value
    },
  })

  const sendJson = (res, statusCode, body) => {
    if (res.headersSent) return
    res.writeHead(statusCode, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    })
    res.end(JSON.stringify(body))
  }

  const readJsonBody = async (req) => {
    const chunks = []
    let bytes = 0
    for await (const chunk of req) {
      bytes += chunk.length
      if (bytes > 262_144) throw new Error('Request body is too large')
      chunks.push(chunk)
    }
    if (chunks.length === 0) return {}
    return JSON.parse(Buffer.concat(chunks).toString('utf8'))
  }

  // --- Host registrations -------------------------------------------------
  ensureAdapter()
  ctx.effect(() => {
    return ctx.tools.register(makeTool())
  }, 'aditzeb: tool registration')

  const registerRoute = (route) => {
    ctx.effect(() => ctx.webServer.register(route), `aditzeb: ${route.path}`)
  }

  registerRoute({
    kind: 'exact',
    path: API_PREFIX + '/status',
    auth: 'required',
    handler: async (req, res) => {
      try {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          sendJson(res, 405, { ok: false, error: 'Use GET.' })
          return
        }
        const url = new URL(req.url || '/', 'http://127.0.0.1')
        sendJson(res, 200, await status({ refresh: url.searchParams.get('refresh') === '1' }))
      } catch (error) {
        sendJson(res, 500, { ok: false, error: error?.message || String(error) })
      }
    },
  })

  registerRoute({
    kind: 'exact',
    path: API_PREFIX + '/config',
    auth: 'required',
    handler: async (req, res) => {
      try {
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'Use POST.' })
          return
        }
        const patch = await readJsonBody(req)
        sendJson(res, 200, await applyConfigPatch(patch))
      } catch (error) {
        sendJson(res, 400, { ok: false, error: error?.message || String(error) })
      }
    },
  })

  registerRoute({
    kind: 'exact',
    path: API_PREFIX + '/refresh',
    auth: 'required',
    handler: async (req, res) => {
      try {
        if (req.method !== 'POST') {
          sendJson(res, 405, { ok: false, error: 'Use POST.' })
          return
        }
        sendJson(res, 200, await status({ refresh: true }))
      } catch (error) {
        sendJson(res, 500, { ok: false, error: error?.message || String(error) })
      }
    },
  })

  // Warm discovery and login state in the background. No request waits for it.
  void refreshModels(false).catch(() => {})
}
