# Ledger — FinTech Platform Demo

A browser-only FinTech dashboard demonstration built with React. Explore customer wallet flows, transfers, budgeting, merchant operations, transaction review, and a rule-based fraud demonstration.

[![Live Demo](https://img.shields.io/badge/Live-GitHub%20Pages-0f172a?style=for-the-badge)](https://prabhtheone.github.io/ledger-fintech-demo/)
[![License](https://img.shields.io/badge/License-MIT-22c55e?style=for-the-badge)](./LICENSE)
[![Security Checks](https://img.shields.io/badge/Security-GitHub%20Actions-2563eb?style=for-the-badge)](./.github/workflows/security.yml)

> **Demo only — not a banking product.** There is no backend, authentication, database, KYC provider, payment gateway, bank connection, or real money movement. All data is local to the browser and can be modified using browser developer tools. Never enter real financial credentials, identity documents, or personal banking information.

## Features

- Customer wallet, mock linked-bank balance, simulated top-ups and transfers.
- Bills, expense tracking, budgets, savings goals and financial insights.
- Rule-based large-transfer warning and transaction flags.
- Merchant sales collection and refunds (simulated).
- Admin transaction review, account suspension toggle and audit trail.
- Customer / merchant / admin role switching for UI navigation demonstrations only.

## What is real vs simulated?

| Area | Behavior |
|---|---|
| React UI, navigation, charts | Runs in the browser |
| Demo transactions and balances | Client-side calculations only |
| Saved state | Browser localStorage; user-controlled |
| Fraud Guard | Demonstration rules; not AI or an actual fraud control |
| OTP / KYC / AML | Simulated; no external provider |
| Merchant collection / refunds | Simulated; no payment rails |
| Admin / merchant roles | UI role switcher only; no authentication or authorization |
| Backend / API / database | Not implemented |

## Run locally

No build step is required for the current static demo. Serve the repository over HTTP; opening index.html directly with file:// can prevent ES module imports from loading.

```bash
git clone https://github.com/prabhtheone/ledger-fintech-demo.git
cd ledger-fintech-demo
python3 -m http.server 8000
```

Open http://localhost:8000.

## Security checks

The Node.js tests validate the shape and bounds of data restored from localStorage. This is a defensive UI-integrity measure, not a security boundary.

```bash
node --check ledger-security.mjs
node --input-type=module --check < ledger-app.js
node --input-type=module --check < main.js
node --test tests/ledger-security.test.mjs
```

GitHub Actions runs syntax checks, these tests, and a TruffleHog scan of the Git history. Vercel response headers are configured in vercel.json.

## Vercel deployment

Import prabhtheone/ledger-fintech-demo into the Vercel team, keep the project root at /, and use the default static deployment settings. This repository needs no environment variables or secrets. Vercel Git integration creates preview deployments for branches and deploys the configured production branch.

## Architecture

```text
index.html
  ├── React / ReactDOM / Recharts / Lucide via pinned ESM URLs
  ├── Tailwind Play CDN (development-oriented styling runtime)
  └── main.js
        └── ledger-app.js (browser runtime)
              ├── ledger-app.jsx (editable React source)
              └── ledger-security.mjs (local-state shape validation)
```

The Tailwind Play CDN is convenient for this no-build demo but is not the recommended production styling workflow. A future production-grade build should compile Tailwind to static CSS and bundle third-party JavaScript locally. Do not weaken the Content Security Policy with unsafe-eval to accommodate runtime compilation.

## Project structure

| Path | Purpose |
|---|---|
| index.html | HTML shell, import map, metadata and CDN configuration |
| main.js | Browser entry point and startup fallback |
| ledger-app.jsx | Editable React source |
| ledger-app.js | Browser-ready runtime used by the page |
| ledger-security.mjs | Defensive parser for browser-persisted demo state |
| tests/ledger-security.test.mjs | Node.js tests for malformed and out-of-range state |
| vercel.json | Vercel security headers |
| .github/workflows/ | Deployment and security workflows |

When editing ledger-app.jsx, regenerate ledger-app.js with:

```bash
npx esbuild ledger-app.jsx --format=esm --jsx=transform \
  --jsx-factory=React.createElement --jsx-fragment=React.Fragment \
  --outfile=ledger-app.js
```

## License

MIT — see LICENSE.
