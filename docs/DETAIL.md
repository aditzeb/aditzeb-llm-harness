# Aditzeb for LLM Harness

Aditzeb is a four-season edition of the LLM Harness desktop interface plus an optional bridge to a locally installed `agy` agent CLI. It is built for a personal setup where `agy` is signed in locally and, optionally, its `agy-byom` gateway is listening on a loopback endpoint (default `http://127.0.0.1:24180`).

## What you get

**Aditzeb seasonal looks.** The bundle registers four themes through the host's supported `ctx.theme` extension point and switches between them while loaded: **Winter** (deep spruce and arctic blue), **Spring** (aubergine plum with blossom pink), **Summer** (lagoon teal with sun gold), and **Autumn** (cedar smoke with amber). The season is saved as `theme` in the bundle row config and shown in **Settings → Aditzeb → Appearance**. A hand-drawn frost-star emblem appears in the sidebar, the gently swaying new-session hero, the orchestration dropdown, and the plugin card.

**Seasonal particles and chat motion.** A lightweight canvas paints snow crystals in Winter, fluttering petals in Spring, slow rising motes in Summer, and turning leaves in Autumn. A new reply settles in with the selected season's arrival motion; your own message enters on a brief gust from the right; the streaming caret breathes while a reply is being written. The canvas is pointer-transparent and `aria-hidden`. All motion switches off under `prefers-reduced-motion`; the particles then appear as one still frame. Status indicators are flat three-bar signal marks, never glowing dots.

**Aditzeb models in the picker.** The host registers an `aditzeb` model provider. Its catalog is discovered from `agy models` and falls back to the bundled catalog while discovery runs. The list may include locally configured frontier models and gateway-provided entries. Choosing one sends the turn through the local agent CLI in the session workspace and streams its text response back to LLM Harness.

**Orchestrator dropdown.** The **Aditzeb orchestration** row at the bottom of the composer model menu opens a compact frost-card dropdown: a header with a seasonal badge, an Orchestrator → Executor hand-off with role captions, a rounded three-way delegation control, tool-access switch, and a status footer. The **Aditzeb** page in Settings has the same controls below the Appearance picker. The strategy is the default used by `aditzeb_run` when its `strategy` argument is omitted; an ordinary chat turn always uses the exact model selected in the model picker.

**Delegation tool.** `aditzeb_run` lets the host delegate a self-contained task with one of three strategies:

- `single` — one CLI turn with the configured orchestrator model, without the planner/executor split.
- `orchestrator` — use the CLI's Orchestrator role with the orchestrator/executor pair configured in the Aditzeb dropdown.
- `swarm` — run the CLI's `/swarm <task>` command so it creates named workers, a shared message board, and a verifier in its own harness.

Per-run orchestration values are passed to the CLI as session-only settings overrides; your global CLI settings are not rewritten.

## Requirements and configuration

- `agy login --status` must report that you are signed in. Requests use the account already cached by the local `agy` CLI.
- If your setup needs the `agy-byom` gateway, it must be online. When it is reachable, the plugin passes its loopback URL to `agy` as `CLOUD_CODE_URL`, `GOOGLE_GEMINI_BASE_URL`, and `AICODE_ENDPOINT_URL`. If the gateway is offline, the dropdown and tool report that clearly.
- The bundle row config accepts `theme` (`winter`, `spring`, `summer`, or `autumn`), `orchestrator`, `executor`, `strategy`, `fullAccess`, `adapterEnabled`, `gatewayUrl`, and `agyPath`. The dropdown and Appearance picker persist changes through the host's config editor.
- `fullAccess: true` (the default) passes `--dangerously-skip-permissions` to `agy` and uses `--mode auto` so a delegated turn can work without interactive prompts. Set it to `false` to let the CLI apply its own headless approval behavior.
- No API key is configured, stored, or required by this repository. The local CLI and any gateway you run manage their own credentials.

## Verified behavior and limits

The bridge uses the local CLI's headless protocol (`--input-format stream-json --output-format stream-json`) for streaming model turns and `--output-format json` for delegated runs. It has no other network endpoint of its own.

- **The local CLI is the acting agent, not a raw token-completion endpoint.** A turn routed through Aditzeb may use the CLI's own file, terminal, browser, and subagent tools inside the session workspace. LLM Harness records the streamed final text and token usage. The CLI's individual tool steps are not replayed into the host's tool-call blocks, and host approvals do not intercept its internal tools; the CLI's own permission policy applies. A model turn is part of an autonomous nested agent session, so token use can be higher than a plain chat-completion provider.
- **Text and history are forwarded; binary inputs are not.** Conversation text, tool-call history, system context, and workspace context are compiled into the CLI prompt. Image and file blocks are represented by descriptive placeholders because the streaming text input accepts text blocks only. Use the CLI or its own client directly for multimodal prompts.
- **One process per turn.** Cancelling a host turn terminates the owned CLI process tree. Each host turn starts a fresh CLI conversation rather than reusing its on-disk conversation id; the full host transcript is supplied each time. This keeps the host's session log authoritative.
- **Swarm is a preview and consumes quota faster.** `/swarm` runs through the CLI's own coordinator, workers, and verifier. The `aditzeb_run` tool waits for the final report; it does not render a live board. Task text is passed on the command line for `/swarm`, so very large swarm briefs (over 24,000 characters) are refused.
- **Seasonal theme and particles apply while the bundle is active.** The underlying host appearance preference is not overwritten; the skin reasserts the configured season when a settings update arrives. The canvas is decorative and stops for reduced-motion users. Disable or remove the bundle to return to the host's own palette.
- **Gateway dependency.** Without `agy-byom`, this bridge reports the gateway offline and refuses new runs. Any model quota remains subject to the CLI's and provider's own limits.

## Privacy

- No analytics, telemetry, remote fonts, remote scripts, or bundled third-party assets exist in this repository.
- No credentials are read from disk by the plugin. Authentication is owned by the installed CLI and gateway.
- The plugin stores only non-secret settings through the host's config editor.
- The seasonal canvas, chat motion, and themes run locally in the renderer.
- When you send a turn through the Aditzeb provider, its text and context are handed to the local CLI process. That process, any gateway you run, and any model provider you configured may transmit data according to their own terms.

## Troubleshooting

- If the Aditzeb model group is missing from the model menu, open the Aditzeb settings page and check the bridge card, or run `agy-byom status --json` and `agy login --status` in a terminal.
- If a run returns an authentication error, sign in again by launching `agy` interactively (or `agy login --browser` / `agy login --no-browser` as shown by `agy --help`).
- If the gateway is offline, start `agy-byom` and reopen the dropdown; the status footer refreshes on demand and every 20 seconds.
