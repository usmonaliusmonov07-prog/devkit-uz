# DevKit UZ 🛠️

**Free • Open-source • Privacy-first • Uzbek & English**

A lightweight developer toolkit with no login, tracking, backend, paid APIs, or third-party JavaScript dependencies. All transformations happen **locally in your browser**.

[Live demo (after enabling GitHub Pages)](https://usmonaliusmonov07-prog.github.io/devkit-uz/) · [Contributing](CONTRIBUTING.md) · [Security policy](SECURITY.md) · [MIT license](LICENSE)

## Features

| Tool | What it does |
| --- | --- |
| JSON Formatter | Pretty-print, minify, and validate JSON |
| Base64 Encoder | UTF-8 aware encoding and decoding (supports Uzbek and emoji) |
| URL Encoder | Percent-encode/decode URI components |
| SHA-256 Hash | Calculate hashes locally via Web Crypto API |
| UUID Generator | Secure random UUID v4 values |
| Password Generator | Cryptographically secure passwords with selectable character sets |
| Text Compare | Safe line-by-line diff for up to 150 lines per input |

**Extra:** responsive design, light/dark mode, Uzbek/English UI, URL-based tool selection, keyboard-accessible controls, copy-to-clipboard, automatic GitHub Actions tests.

## Local setup

No build tools are needed to run the site. ES modules must be served via HTTP (not opened with file://).

Run one of:

\`\`\`bash
python -m http.server 8000
# or
npx serve .
\`\`\`

Then open http://localhost:8000.

## Tests

Node.js 20+ required for the test suite.

\`\`\`bash
npm test
npm run check
\`\`\`

GitHub Actions runs these commands on every push and pull request to \`main\`.

## Publish with GitHub Pages

1. Open **Settings → Pages** in the repository.
2. Select **Deploy from a branch**, choose **main** and **/(root)**.
3. Save. The page will appear at [usmonaliusmonov07-prog.github.io/devkit-uz](https://usmonaliusmonov07-prog.github.io/devkit-uz/) once deployment finishes.

## Technical notes

- Browser-native **ES modules**, HTML and CSS. No build step and no dependencies.
- Uses Web Crypto API (\`crypto.subtle\`, \`crypto.randomUUID\`, and \`crypto.getRandomValues\`); secure HTTPS or localhost is required.
- User-provided content is placed in DOM with \`textContent\`, never interpreted as HTML.
- Only the selected theme and language are stored in \`localStorage\`. Tools do not store your inputs.
- Passwords use the platform CSPRNG, rejection sampling and a guaranteed character from each selected category.
- Base64 works on UTF-8 text; it is **encoding, not encryption**.
- SHA-256 is a general-purpose digest, not a password hashing algorithm.
- Diff algorithm is a longest-common-subsequence comparison, limited to 150 lines per side to bound CPU/memory usage.
- This project is a local utility, not a secure password vault.

## Project structure

\`\`\`text
devkit-uz/
├── index.html
├── css/style.css
├── js/app.js
├── js/core.js
├── tests/core.test.js
├── .github/workflows/ci.yml
├── package.json
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
└── LICENSE
\`\`\`

## Roadmap

- [x] Version 1.0: 7 practical developer tools
- [x] Responsive design, two languages, dark mode
- [x] Automated unit tests and GitHub CI
- [ ] Export/import of tool settings
- [ ] More accessible error explanations in both languages
- [ ] Improved diff for longer files
- [ ] Community-reported features and translations

We welcome real bug reports and contributions. See [CONTRIBUTING.md](CONTRIBUTING.md).

Maintained by [@usmonaliusmonov07-prog](https://github.com/usmonaliusmonov07-prog).