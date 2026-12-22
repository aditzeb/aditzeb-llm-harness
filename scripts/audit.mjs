#!/usr/bin/env node
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import os from 'node:os'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SKIP_DIRS = new Set(['.git', 'node_modules', 'coverage'])
const TEXT_EXTENSIONS = new Set(['', '.js', '.mjs', '.cjs', '.json', '.md', '.yml', '.yaml', '.svg', '.txt', '.html', '.css'])
const IMAGE_EXTENSIONS = new Set(['.png', '.gif', '.webp'])
const LEGACY_BRAND = ['anti', 'gravity'].join('')

// These are rules, not findings. Never print a matched value: it may itself be sensitive.
const RULES = [
  ['legacy brand token', new RegExp(LEGACY_BRAND, 'i')],
  ['Google API key', /AIza[0-9A-Za-z_-]{35}/],
  ['GitHub token', /(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['OpenAI-style key', /\bsk-[A-Za-z0-9_-]{20,}\b/],
  ['AWS access key', /\bAKIA[0-9A-Z]{16}\b/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
  ['private key block', new RegExp(['-----BEGIN [A-Z ]*', 'PRIVATE KEY-----'].join(''))],
  ['JWT-like value', /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/],
  ['credential-style assignment', /\b(?:api[_-]?key|client[_-]?secret|access[_-]?token|password)\b\s*[:=]\s*['"`][^'"`\s]{8,}/i],
  ['Windows user-directory path', /[A-Za-z]:[\\/]+Users[\\/]+/],
  ['POSIX user-directory path', /(?:^|[\s"'(])\/(?:Users|home)\/[^/\s"'`]+/m],
  ['email address', /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i],
]

const GENERIC_IDENTIFIERS = new Set([
  'root', 'user', 'users', 'admin', 'administrator', 'runner', 'ubuntu',
  'github', 'codespace', 'vscode', 'windows', 'system', 'local', 'host',
])
const localIdentifiers = [...new Set([
  os.userInfo().username,
  process.env.USERNAME,
  process.env.USER,
  os.hostname(),
  process.env.COMPUTERNAME,
])].filter(value => typeof value === 'string'
  && value.trim().length >= 4
  && !GENERIC_IDENTIFIERS.has(value.trim().toLowerCase()))

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const localPatterns = localIdentifiers.map(value => new RegExp(
  `(?:^|[^a-z0-9])${escapeRegExp(value)}(?=$|[^a-z0-9])`,
  'im',
))

const files = []
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue
    const path = join(directory, entry.name)
    if (entry.isDirectory()) walk(path)
    else if (entry.isFile()) files.push(path)
  }
}
walk(ROOT)

const findings = []
let textFiles = 0
let imageFiles = 0
for (const file of files.sort()) {
  const rel = relative(ROOT, file).split(sep).join('/')
  const extension = extname(file).toLowerCase()
  const isImage = IMAGE_EXTENSIONS.has(extension)
  if (!isImage && !TEXT_EXTENSIONS.has(extension)) {
    findings.push({ rel, rule: 'unreviewed binary file', line: 1 })
    continue
  }
  if (isImage) imageFiles += 1
  else textFiles += 1
  // The image formats are still checked as text for accidentally embedded
  // paths, identifiers, brand tokens, or credential-shaped metadata.
  const text = readFileSync(file, 'utf8')
  const lines = text.split(/\r?\n/)
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index]
    for (const [rule, pattern] of RULES) {
      if (pattern.test(line)) findings.push({ rel, rule, line: index + 1 })
    }
  }
  for (const pattern of localPatterns) {
    if (pattern.test(text)) findings.push({ rel, rule: 'local machine identifier', line: 1 })
  }
}

if (findings.length > 0) {
  console.error(`Privacy audit failed: ${findings.length} finding(s).`)
  for (const finding of findings) {
    console.error(`  ${finding.rel}:${finding.line} — ${finding.rule}`)
  }
  process.exit(1)
}

console.log(`Privacy audit passed: ${textFiles} text files and ${imageFiles} images checked, 0 findings.`)
console.log('Checked: credential-like values, personal paths, email addresses, local machine identifiers, legacy brand tokens.')
