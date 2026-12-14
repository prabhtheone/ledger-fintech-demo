# Ledger — FinTech Platform Demo

A browser-only FinTech dashboard demo built with React. It demonstrates a digital wallet, simulated transfers and bill payments, transaction categorisation, budgets, savings goals, insights, merchant workflows, and an admin review console.

[![Live Demo](https://img.shields.io/badge/Live-Vercel-000000?style=for-the-badge&logo=vercel)](https://ledger-fintech-demo.vercel.app/)
[![CI](https://github.com/prabhtheone/ledger-fintech-demo/actions/workflows/security.yml/badge.svg?branch=main)](https://github.com/prabhtheone/ledger-fintech-demo/actions/workflows/security.yml)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](./LICENSE)

> **Demo only — not a banking product.** This project has no backend, real authentication, database, KYC provider, payment gateway, bank connection, or real money movement. Balances, transactions, onboarding, and role switching are simulated in the browser. State is stored in `localStorage` and can be inspected or modified with browser developer tools. Never enter real banking credentials, identity documents, or personal financial information.

## Features

- **Customer wallet:** mock linked-bank balance, add-money flow, send-money flow, and transaction history.
- **Bills and expenses:** simulated bill payments and expense logging with positive amount, decimal precision, and maximum-value validation.
- **Budgets:** monthly category budgets calculated from debit transactions; saved recategorisation updates the affected category totals.
- **Budget guard:** bill payments that exceed the monthly Bills budget pause for explicit confirmation before being recorded.
- **Money precision:** paise-safe arithmetic and INR formatting for values with up to two decimal places.
- **Insights and goals:** spending charts, financial-health demonstration, and savings-goal screens.
- **Merchant tools:** simulated sales collection and refunds.
- **Admin tools:** flagged-transaction review, account-suspension demonstration, and audit trail.
- **Responsive UI:** customer, merchant, and admin demonstration views.

## What is real vs simulated?

| Area | Behavior |
|---|---|
| React UI, navigation, charts | Runs in the browser |
| Wallet, linked bank, transfers, bill payments | Simulated client-side state changes |
| Currency calculations | Paise-safe integer arithmetic |
| Saved state | Browser `localStorage`; user-controlled |
| Fraud flags | Demonstration rules only; not an AI model or a real fraud control |
| OTP / KYC / AML | Simulated; no external identity provider |
| Merchant collection / refunds | Simulated; no payment rails |
| Admin / merchant roles | UI role switcher only; no authentication or authorization |
| Backend / API / database | Not implemented |

## Run locally

No build step is required for the current static demo. Serve the repository over HTTP; opening `index.html` directly with `file://` can prevent ES module imports from loading.

```bash
git clone https://github.com/prabhtheone/ledger-fintech-demo.git
cd ledger-fintech-demo
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000).

## Tests and CI

Use Node.js 20 or newer. Run the full automated test suite from the repository root:

```bash
node --check ledger-security.mjs
node --check ledger-finance.mjs
node --input-type=module --check < ledger-app.js
node --input-type=module --check < main.js
node --test tests/*.test.mjs
```

The Node test suite covers:

- Persisted-state shape, size, numeric bounds, categories, and notification validation.
- Decimal parsing, invalid amount rejection, paise-safe arithmetic, INR formatting, category debit totals, and budget boundaries.
- Import-map dependency mappings, the inline import-map SHA-256 hash in the Content Security Policy, local startup wiring, and no-store cache rules for the HTML entry routes.

GitHub Actions runs the syntax checks, all Node tests, and a TruffleHog scan across the full Git history. The current main-branch CI workflow is [Security checks](.github/workflows/security.yml).

## Deployment

The live demo is hosted on Vercel:

[https://ledger-fintech-demo.vercel.app](https://ledger-fintech-demo.vercel.app)

Vercel Git integration creates Preview deployments for branches and deploys `main` to Production. The project requires no environment variables or secrets. Security response headers, including the CSP import-map hash and no-store HTML cache policy, are configured in `vercel.json`.

When testing a newly deployed version, use a hard refresh if an older browser tab is still open. The root HTML routes are configured with `Cache-Control: no-store` so a stale HTML document cannot keep an outdated CSP hash.

## Architecture

```text
index.html
  ├── pinned React / ReactDOM / Recharts / Lucide ESM imports
  ├── Tailwind Play CDN
  └── main.js
        └── ledger-app.js (browser runtime)
              ├── ledger-app.jsx (editable React source)
              ├── ledger-security.mjs (local-state shape validation)
              └── ledger-finance.mjs (paise-safe money helpers)
```

`ledger-app.js` is the browser-ready runtime loaded by the page; `ledger-app.jsx` is the editable React source. Keep both files in sync when changing application UI or behavior. Regenerate the runtime from the JSX source with:

```bash
npx esbuild ledger-app.jsx --format=esm --jsx=transform \
  --jsx-factory=React.createElement --jsx-fragment=React.Fragment \
  --outfile=ledger-app.js
```

The Tailwind Play CDN is convenient for this no-build demo but is not the recommended production styling workflow. A future production-grade build should compile Tailwind to static CSS and bundle third-party JavaScript locally. Do not weaken the Content Security Policy with `unsafe-eval` to accommodate runtime compilation.

## Project structure

| Path | Purpose |
|---|---|
| `index.html` | HTML shell, import map, metadata, and CDN configuration |
| `main.js` | Browser entry point and startup fallback |
| `ledger-app.jsx` | Editable React source |
| `ledger-app.js` | Browser-ready React runtime used by the page |
| `ledger-security.mjs` | Defensive parser for browser-persisted demo state |
| `ledger-finance.mjs` | Paise-safe currency arithmetic and formatting |
| `tests/ledger-security.test.mjs` | Persisted-state validation tests |
| `tests/ledger-finance.test.mjs` | Money parsing, arithmetic, formatting, and budget tests |
| `tests/site-security.test.mjs` | CSP, import-map, startup, and cache-policy tests |
| `vercel.json` | Vercel security headers and HTML cache policy |
| `.github/workflows/security.yml` | CI checks and full-history secret scan |

## License

MIT — see [LICENSE](./LICENSE).
