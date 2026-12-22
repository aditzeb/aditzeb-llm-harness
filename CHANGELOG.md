# Changelog

All notable changes to Aditzeb for LLM Harness are recorded here.

## [2.0.0] - 2026-12-23

### Changed

- Rebranded the bundle to **Aditzeb for LLM Harness** across UI copy, metadata, identifiers, documentation, and package naming.
- Replaced legacy product references and identifiers; the model provider and tool are now `aditzeb` and `aditzeb_run`.
- Redesigned the orchestration dropdown as a compact frost-card: a single-line header with seasonal tag, an orchestrator → executor flow, quieter field labels, rounded selects, and a clearer access section.
- Moved client CSS and component prefixes to `adz-*`.

### Security

- Added a repository privacy audit (`npm test`) that rejects credential-like values, personal paths, email addresses, and legacy brand strings.
- Added public repository documentation: license, security policy, privacy policy, architecture notes, and contribution guidance.
- Removed every legacy third-party product name from the repository's own files.

## [1.1.0] - 2026-12-23

### Added

- Winter theme with a deep spruce and ink-blue palette.
- Animated canvas snowfall with six-armed snow crystals.
- Chat entry motion and a streaming caret.
- Snow-and-motion disablement under `prefers-reduced-motion`.

### Changed

- Replaced the status dot with a flat three-bar signal mark.
- Renamed the UI to Aditzeb and refreshed the frost-star emblem.

## [1.0.0] - 2026-12-23

### Added

- Initial local bundle: host model provider, composer model menu, orchestration settings, and delegated single/orchestrator/Swarm modes.
