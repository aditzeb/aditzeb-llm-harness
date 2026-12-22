# Security and privacy audit

**Audit date:** 2026-12-23  
**Scope:** the complete repository tree prepared for its first public push: source files, metadata, documentation, artwork, automation, and contribution templates.

## Result

**Pass.** `npm test` reports:

```text
Privacy audit passed: 23 text files checked, 0 findings.
```

The audit is repeatable from a clean checkout with Node.js 22 or 24; it requires no network access or package installation.

## Checks performed

| Area | Method | Result |
| --- | --- | --- |
| Credentials and keys | Pattern scan for cloud API keys, GitHub tokens, Slack tokens, JWT-like strings, private-key blocks, and credential-style assignments | 0 findings |
| Personal identifiers | Dynamic checks for the local machine's username and hostname, plus scans for email addresses, Windows user-directory paths, and POSIX home-directory paths | 0 findings |
| Brand and copyright hygiene | Case-insensitive scan for the retired product name across file contents and paths; manual provenance review of every file | 0 legacy tokens; no third-party code, fonts, icons, or copied templates bundled |
| Outbound references | Manual URL review | Only the loopback gateway URL, W3C SVG namespace, and Unlicense URL appear |
| Local validation | `npm test` runs the syntax checks and this audit with no network or package installation | Passing |
| Git history | Repository initialized from the audited tree as its root commit after all checks | No pre-audit history |

## Deliberate design decisions

- **No credential handling.** The bundle neither requests nor stores API keys. The host sets a documented, non-secret placeholder value for a local gateway environment variable only when no value is present; it is not a provider credential. Authentication stays with the installed CLI and gateway.
- **Original artwork.** The frost-star emblem is an original inline SVG and `icon.svg`; no third-party icon sets, logos, fonts, or stock images are used.
- **No external resources.** The snow, theme, and chat motion use local CSS, Canvas, and React only. There are no remote fonts, CDNs, analytics, or telemetry calls.
- **Public-domain dedication.** Original project code and artwork are dedicated to the public domain under the Unlicense. Product and model names remain the property of their respective owners and are used only as non-endorsing technical identifiers where required for interoperability.
- **Private reporting path.** Vulnerability reports are directed to GitHub private vulnerability reporting; no personal email address is published.

## Limitations

This is an engineering audit, not legal advice or a guarantee against every possible interpretation of third-party rights. It cannot prove that no other party has independently created similar code. A trademark or licensing attorney should be consulted for a formal legal opinion. Automated checks reduce risk; they do not replace human review of future pull requests.

## Reproduction

```sh
npm test
```

The check runs `node --check` on both runtime files and executes [`scripts/audit.mjs`](../scripts/audit.mjs) against the whole tree.
