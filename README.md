# Aditzeb for LLM Harness

<p align="center">
  <img alt="release" src="https://img.shields.io/github/v/release/aditzeb/aditzeb-llm-harness?style=flat-square&label=release&color=f2ad68">
  <img alt="license" src="https://img.shields.io/badge/license-Unlicense-73d7b4?style=flat-square">
  <img alt="themes" src="https://img.shields.io/badge/themes-4-f3a9c9?style=flat-square">
  <img alt="runtime dependencies" src="https://img.shields.io/badge/runtime%20deps-0-8acaff?style=flat-square">
  <img alt="telemetry" src="https://img.shields.io/badge/telemetry-none-73d7b4?style=flat-square">
</p>

**A four-season theme and local model bridge for the LLM Harness desktop app.**  
Soft snowfall, spring petals, summer sun motes, and autumn leaves — each with its own palette, chat arrival motion, and an orchestration dropdown that finally feels calm.

<p align="center">
  <img src="docs/assets/preview.png" alt="Aditzeb for LLM Harness — winter new-session view" width="880">
</p>

## At a glance

| | |
| --- | --- |
| **Seasonal themes** | 4 — Winter, Spring, Summer, Autumn |
| **Ambient styles** | snow crystals · plum petals · rising sun motes · drifting leaves |
| **Chat motion** | snowfall arrival, user-message gust, breathing streaming caret |
| **Locales** | English · 简体中文 |
| **Runtime dependencies** | 0 |
| **Telemetry** | None |
| **Privacy audit** | `npm test` — 0 findings |
| **License** | Unlicense (public-domain dedication) |

## Four seasons, one click

Open **Settings → Aditzeb → Appearance** and choose a mood. The palette, component accents, and ambient layer switch together; the choice is saved in your harness config and comes back after a restart. Reduced-motion users get a still frame and no CSS chat animation.

<p align="center">
  <img src="docs/assets/seasons.gif" alt="Animated preview of Winter, Spring, Summer and Autumn themes" width="820">
</p>

| Theme | Palette | Ambient layer | Chat feel |
| --- | --- | --- | --- |
| **Winter** | Deep spruce & arctic blue | six-armed snow crystals falling | replies settle like snow |
| **Spring** | Aubergine plum & blossom pink | fluttering petals | soft, quick arrival |
| **Summer** | Lagoon teal & sun gold | slow rising motes | warm, light motion |
| **Autumn** | Cedar smoke & amber | drifting, turning leaves | grounded, calm flow |

## The orchestration dropdown

The model menu's **Aditzeb** row opens a compact frost card: a single-line header with a seasonal tag, an Orchestrator → Executor hand-off, rounded selects, a quiet delegation control, and a clear tool-access caution. It uses the selected season's accent automatically.

- **Orchestrator model** — plans and reviews.
- **Executor model** — builds, searches, edits, and tests.
- **Delegation default** — `single`, `orchestrator`, or `swarm` for delegated `aditzeb_run` calls.
- **Full access for the CLI** — opt-in skip-permissions behavior for delegated runs; read the caution before turning it on.

A normal chat turn always uses the exact model selected in the composer.

## Quick start

1. Copy or clone this repository to a stable folder.
2. In LLM Harness, open **Plugins → Add plugin** and select this folder.
3. Pick a model under **Aditzeb** in the composer's model menu.
4. Open **Settings → Aditzeb → Appearance** to pick your season.
5. Open the **Aditzeb orchestration** row in the same model menu to set your planner, executor, and delegation default.

The full walkthrough — install, theme switching, dropdown, delegation, configuration, and troubleshooting — is in **[docs/USAGE.md](docs/USAGE.md)**.

### Requirements

- LLM Harness desktop **0.3.0-rc.4** or a compatible release in the `^0.3.0-rc.4` range.
- A locally installed and signed-in `agy` CLI. Check with `agy login --status`.
- The optional `agy-byom` loopback gateway on `http://127.0.0.1:24180` (or the endpoint in `AGY_BYOM_USER_ENV`) to expose its configured models.
- No API keys are required by, stored in, or read by this repository. Authentication stays with the installed CLI and gateway.

## Configuration

The bundle row accepts:

| Key | Purpose |
| --- | --- |
| `theme` | Season: `winter`, `spring`, `summer`, or `autumn`. |
| `orchestrator` | Default planner model id. |
| `executor` | Default executor model id. |
| `strategy` | `single`, `orchestrator`, or `swarm` for `aditzeb_run`. |
| `fullAccess` | Pass the CLI's skip-permissions flag for delegated runs. |
| `adapterEnabled` | Register the Aditzeb provider. |
| `gatewayUrl` | Loopback URL of the local model gateway. |
| `agyPath` | Optional absolute path to the `agy` executable. |

Changes made in the UI are saved through the host's config editor. Secrets never belong in this configuration.

## Privacy and security

Aditzeb has **no telemetry, analytics, remote scripts, fonts, or bundled third-party assets**. The ambient canvas and chat effects are local code. Conversation text, tool history, and system context are forwarded to the locally installed CLI when you use the Aditzeb provider; that CLI and any gateway or model provider you configure have their own data practices.

Read [SECURITY.md](SECURITY.md), [PRIVACY.md](PRIVACY.md), and the [security and privacy audit](docs/SECURITY-AUDIT.md) before enabling **Full access for the CLI**. To report a vulnerability, use GitHub's private vulnerability reporting on this repository.

## Development

```sh
npm test
```

The test command performs JavaScript syntax checks plus a repository privacy audit. There are no third-party runtime dependencies. Run it on Node.js 22 or 24.

Repository layout:

- [client.js](client.js) — browser bundle: palettes, theme picker, seasonal canvas, chat motion, slot UI.
- [index.js](index.js) — host bundle: provider adapter, `aditzeb_run` tool, local settings API.
- [cordis.patch.yml](cordis.patch.yml) — host bundle manifest.
- [docs/USAGE.md](docs/USAGE.md) — user guide.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — how the two halves fit together.
- [docs/assets](docs/assets) — screenshot and animated preview.
- [locale](locale) / [icon.svg](icon.svg) — display metadata and original artwork.

## License and attribution

The original code, artwork, and documentation in this repository are dedicated to the public domain under the [Unlicense](LICENSE). No third-party code, images, fonts, or icons are bundled. `agy` and other product names remain the property of their respective owners. This project is independent and is not sponsored or endorsed by any vendor.
