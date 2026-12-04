# Security Policy

## Supported versions

We aim to fix security issues affecting the latest version of DevKit UZ on the default branch.

## Reporting a vulnerability

Please do **not** publish a working exploit or sensitive details in a public GitHub issue.

Use the repository's GitHub **Security** tab and private vulnerability reporting feature if enabled. If it is not enabled, open a minimal public issue asking the maintainer for a private contact route, without revealing exploit details.

Include the affected tool, a reproduction outline, impact and suggested fix if known.

## Privacy design

- Inputs are processed locally and are not uploaded to an application server.
- No analytics, login, ad scripts or third-party API calls are included.
- Language and theme preferences are the only values stored in localStorage.
- Clipboard copying requires browser permission.
- Secure randomness and hashing require HTTPS or localhost.

**Do not paste sensitive credentials into tools unless you trust the device and browser environment.**