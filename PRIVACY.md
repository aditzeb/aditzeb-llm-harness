# Privacy policy

Aditzeb for LLM Harness is a local desktop bundle. It does not operate a server, an account system, or a telemetry service.

## What the plugin collects

Nothing. The repository contains no analytics, tracking pixels, identifiers, remote scripts, remote fonts, or network beacons.

## What the plugin stores

The plugin persists only non-secret preferences through the host's configuration editor:

- orchestrator model id;
- executor model id;
- default delegation strategy;
- `fullAccess` preference;
- provider enable/disable preference;
- optional loopback gateway URL and CLI path.

It does not read or store API keys. Credentials remain in the installed CLI and gateway.

## What leaves the machine

The plugin itself makes no outbound requests. When you select an Aditzeb model or call `aditzeb_run`, it hands the prompt and relevant conversation context to the locally installed `agy` CLI. That CLI, any gateway you configure, and the model providers behind them process that data under their own terms and privacy policies. This project does not control those services.

The client-side snow, chat motion, theme, and dropdown are rendered locally. No usage data is collected from them.

## Links

Documentation links open in the host's normal browser and are subject to that browser's privacy practices.

## Contact

For privacy questions, open a GitHub issue that contains no personal data. For vulnerabilities, follow [SECURITY.md](SECURITY.md).
