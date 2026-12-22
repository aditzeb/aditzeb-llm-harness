# Contributing

Thanks for considering a contribution.

1. Open an issue describing the bug or the narrow improvement you want to make.
2. Fork the repository and create a topic branch.
3. Keep changes focused. Do not add copied code, artwork, fonts, or brand assets from other projects.
4. Run the checks before opening a pull request:

   ```sh
   npm test
   ```

5. Describe what you tested and include sanitized reproduction details only.

## Content rules

- Keep the branding to **Aditzeb for LLM Harness**. Do not introduce third-party product names or logos into names, identifiers, copy, or artwork.
- Do not include API keys, tokens, passwords, local absolute paths, hostnames, real usernames, email addresses, or screenshots containing private data.
- Keep user-facing text in the `EN` and `ZH` dictionaries in `client.js`, and update both locales.
- Preserve reduced-motion behavior and keyboard focus states when changing the UI.
- Use semantic host tokens (`--dsw-*`) instead of hard-coded palette values in new UI CSS.

## Licensing of contributions

By contributing, you agree that your contribution is dedicated to the public domain under the repository's [Unlicense](LICENSE).

## Security

Do not report vulnerabilities in a public issue. Use the process in [SECURITY.md](SECURITY.md).
