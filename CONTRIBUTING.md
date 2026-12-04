# Contributing to DevKit UZ

Thanks for helping make useful developer tools accessible in Uzbek and English!

## How to help

- Try the app and report **reproducible** bugs.
- Suggest practical tools that work fully in-browser without collecting user data.
- Improve accessible labels, keyboard navigation, code, documentation or translations.
- Add focused tests when fixing a bug or adding a tool.

## Workflow

1. Search existing issues before opening a new one.
2. For larger changes, create an issue describing the use case first.
3. Fork the repository and create a descriptive branch (for example \`fix/base64-error\`).
4. Make the smallest useful change and add/update tests.
5. Run \`npm run check\` and \`npm test\` with Node 20+.
6. Open a pull request explaining what changed, why, and how to test it.

## Style and quality

- Use plain browser JS modules, HTML, and CSS where possible.
- Keep tools offline-first and do not send input to external servers.
- Use \`textContent\` for untrusted content, never inject raw HTML.
- Maintain Uzbek and English translations for user-facing additions.
- Make controls accessible and support mobile layouts.
- Do not add dependencies without discussing the trade-offs.

## Community principles

Be respectful, constructive, and patient. Focus on the code and documented behavior, not people. Do not post secrets, personal data, or security exploits in public issues.

For security concerns, see [SECURITY.md](SECURITY.md).

All accepted contributions are covered by the project's MIT license.