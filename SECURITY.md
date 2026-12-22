# Security policy

## Supported versions

Security fixes are provided for the latest release in the `2.x` line.

## Reporting a vulnerability

Please use **GitHub private vulnerability reporting** from this repository's **Security** tab. Do not open a public issue for a vulnerability or paste credentials, tokens, personal data, or local absolute paths into an issue.

Include the affected version, the component involved, minimal reproduction steps, and the expected impact. This is a volunteer project, so response times are not guaranteed; responsible disclosure is appreciated.

## Scope

In scope:

- the bundle code in `index.js` and `client.js`;
- the manifest and configuration handling in this repository;
- issues that expose local data, bypass a host permission boundary, or make unsafe defaults.

Out of scope:

- the host application itself;
- the separately installed local agent CLI and its gateway;
- model providers and their services;
- findings that require a modified local package or an already-compromised machine.

## Security design

- The plugin does not accept, store, or read API keys. Authentication belongs to the installed CLI and gateway.
- The plugin has no analytics, remote scripts, remote fonts, or telemetry endpoint.
- Host routes live under `/aditzeb/api` and require the host's normal authentication.
- Saved plugin settings are non-secret defaults. They are handled by the host configuration editor.
- `fullAccess` is an explicit, documented opt-in for delegated runs. With it enabled, the local CLI can execute tools without per-call host prompts and its internal tool calls are not replayed into the host transcript.
- Conversation text is forwarded to the local CLI when the Aditzeb provider is selected. Review the privacy policy before using it with sensitive material.

See [PRIVACY.md](PRIVACY.md) and [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
