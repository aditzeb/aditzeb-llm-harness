# Aditzeb for LLM Harness

A winter edition of the LLM Harness desktop interface: deep-spruce surfaces, drifting snow, quiet chat motion, and a local model bridge. Aditzeb is an independent community plugin, not affiliated with or endorsed by any model or CLI vendor.

## Highlights

- **Winter interface** — deep ink-blue surfaces, snow-toned type, a hand-drawn frost-star emblem, and a gently swaying new-session mark.
- **Falling snow** — a lightweight canvas layer with small six-armed crystals. Decorative, pointer-transparent, and disabled for `prefers-reduced-motion`.
- **Chat motion** — new replies settle in like fresh snow, user messages arrive on a brief gust, and the streaming caret breathes while a reply is written.
- **Local model bridge** — an **Aditzeb** provider in the model picker discovers locally available models through the installed `agy` CLI.
- **Orchestration pane** — one compact dropdown for choosing the orchestrator, executor, default delegation strategy, and tool-access mode.
- **`aditzeb_run` tool** — delegate a self-contained task in `single`, `orchestrator`, or `swarm` mode through the local agent CLI.

See [docs/DETAIL.md](docs/DETAIL.md) for the full behavior and limitations.

## Requirements

- LLM Harness desktop **0.3.0-rc.4** or a compatible release in the `^0.3.0-rc.4` range.
- A locally installed and signed-in `agy` CLI. Check with `agy login --status`.
- The optional `agy-byom` loopback gateway on `http://127.0.0.1:24180` (or the endpoint in `AGY_BYOM_USER_ENV`) to expose its configured models.
- No API keys are required by, stored in, or read by this repository. Authentication stays with the installed CLI and gateway.

## Install

1. Copy or clone this repository to a stable folder on your machine.
2. Open **Plugins → Add plugin** in LLM Harness.
3. Select this folder. The bundle manifest is `package.json`; no build step is required.
4. Pick a model under **Aditzeb** in the composer's model menu.

To update, pull the repository and use **Plugins → Refresh** or re-enable the plugin. To uninstall, disable or remove the bundle from the Plugins page.

## Use

Open the composer model menu and choose a model under **Aditzeb**. The adjacent **Aditzeb** row opens the orchestration dropdown:

- **Orchestrator** — the planning model.
- **Executor** — the model that carries out the plan.
- **Delegation default** — the strategy used by `aditzeb_run` when no strategy is supplied.
- **Tool access** — when enabled, delegated runs pass the CLI's skip-permissions flag; read the caution in the dropdown.

The default orchestration values can also be changed on the **Aditzeb** page in Settings. An ordinary chat turn uses the exact model selected in the composer; the delegation default applies only to `aditzeb_run`.

## Configuration

The bundle row accepts:

| Key | Purpose |
| --- | --- |
| `orchestrator` | Default planner model id. |
| `executor` | Default executor model id. |
| `strategy` | `single`, `orchestrator`, or `swarm` for `aditzeb_run`. |
| `fullAccess` | Pass the CLI's skip-permissions flag for delegated runs. |
| `adapterEnabled` | Register the Aditzeb provider. |
| `gatewayUrl` | Loopback URL of the local model gateway. |
| `agyPath` | Optional absolute path to the `agy` executable. |

Changes made in the UI are saved through the host's config editor. Secrets never belong in this configuration.

## Privacy and security

Aditzeb has **no telemetry, analytics, remote scripts, or bundled fonts**. The snow and chat effects are local CSS and canvas code. Conversation text, tool history, and system context are forwarded to the locally installed CLI when you use the Aditzeb provider; that CLI and any gateway or model provider you configure have their own data practices.

Read [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), and the [security and privacy audit](docs/SECURITY-AUDIT.md) before enabling **Full access for the CLI**. To report a vulnerability, use GitHub's private vulnerability reporting on this repository.

## Development

```sh
npm test
```

The test command performs JavaScript syntax checks plus a repository privacy audit. There are no third-party runtime dependencies. Run it on Node.js 22 or 24.

Repository layout:

- [client.js](client.js) — browser bundle: theme tokens, UI components, snow canvas, chat motion.
- [index.js](index.js) — host bundle: provider adapter, `aditzeb_run` tool, local settings API.
- [cordis.patch.yml](cordis.patch.yml) — host bundle manifest.
- [locale](locale) / [icon.svg](icon.svg) — display metadata and original artwork.
- [docs/DETAIL.md](docs/DETAIL.md) — behavior, limitations, and troubleshooting.

## License and attribution

The original code and artwork in this repository are dedicated to the public domain under the [Unlicense](LICENSE). No third-party code, images, fonts, or icons are bundled. `agy` and other product names remain the property of their respective owners. This project is independent and is not sponsored or endorsed by any vendor.
