# Security Policy

## Supported versions

Only the `main` branch and the site deployed from it.

## Reporting a vulnerability

**Do not open a public issue.** Use GitHub's private reporting: the **Security** tab > **Report a vulnerability**.

Please include:

- What the vulnerability is and which file it is in.
- Steps to reproduce it.
- What could happen as a result.

You will get a reply within 7 days. Once it is fixed, you will be credited if you want.

## Scope

The site is static HTML with no backend and stores no user data (only `localStorage`, to remember which branches are on). The most useful reports are:

- Data in `data/*.json` or `locales/` that can inject script into a page (XSS).
- Workflows in `.github/workflows/` that could be abused.
- The scripts in `scripts/` fetching unsafe content.
