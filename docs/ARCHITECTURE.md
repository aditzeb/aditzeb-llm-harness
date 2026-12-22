# Architecture

Aditzeb for LLM Harness is a two-part bundle for the LLM Harness desktop app. It is shipped as plain ES modules with no build step and no runtime npm dependencies.

## Host half — `index.js`

- Registers the `aditzeb` model provider with the host LLM service.
- Discovers model ids from the locally installed `agy` CLI, with a bundled fallback list while discovery is running.
- Registers the `aditzeb_run` tool for delegated `single`, `orchestrator`, and `swarm` runs.
- Proxies the local loopback gateway and the CLI's login status through authenticated `/aditzeb/api` routes.
- Applies defaults into host-managed configuration.

The CLI process receives the conversation as prompt text and streams its final text response back to the host. Binary attachments are represented only by placeholders; their bytes are not forwarded.

## Client half — `client.js`

- Registers four theme ids (`aditzeb-winter`, `aditzeb-spring`, `aditzeb-summer`, `aditzeb-autumn`) through the host theme service, switches to the `theme` saved in the bundle row, and restores the previous preference on disposal.
- Contributes the sidebar mark, sidebar name, hero mark, composer dock, model-menu option and pane, settings section, and overlay skin through host slots.
- Renders the seasonal canvas (`snow`, `petal`, `mote`, or `leaf`) with `requestAnimationFrame` and disables motion under `prefers-reduced-motion`.
- Saves theme and orchestration settings through the authenticated host API.
- Holds all copy in English and Simplified Chinese dictionaries.
- Has no external asset requests. The emblem is inline SVG; the icon is a local SVG.

## Data flow

```text
composer model selection
        │
        ▼
host model provider (aditzeb)
        │  prompt + transcript text
        ▼
local agy CLI ──(optional)── loopback gateway ── model provider
        ▲
        │  streamed final text
host transcript

theme picker + dropdown ── authenticated host route ── host config editor
```

## Security boundaries

- The plugin never reads or stores provider credentials.
- Its HTTP routes require host authentication.
- The local CLI gateway defaults to loopback (`http://127.0.0.1:24180`), and the URL is configurable only through host settings.
- With `fullAccess` enabled, the plugin passes the CLI's skip-permissions flag for delegated runs. The CLI's internal tools then run without per-call host prompts and are not individually replayed into the host transcript.
- The ambient canvas layer is pointer-transparent and hidden from assistive technology.

## Files

| Path | Role |
| --- | --- |
| `index.js` | Host provider, tool, routes, model discovery. |
| `client.js` | Seasonal palettes, slotted UI, theme picker, ambient canvas, chat motion, dropdown. |
| `cordis.patch.yml` | Bundle manifest row. |
| `locale/*.json` | Plugin Manager title and description. |
| `icon.svg` | Original frost-star emblem. |
| `scripts/audit.mjs` | Repository privacy and brand audit. |
| `docs/USAGE.md` | Installation and feature walkthrough. |
