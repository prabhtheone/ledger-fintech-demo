# Security Policy

## Project security boundary

Ledger is a **browser-only FinTech demonstration**, not a production financial service. It has no server, database, identity provider, authentication system, authorization layer, bank integration, payment gateway, or real money movement.

All application state is held in browser localStorage. A visitor can inspect or change that data, call client-side functions, switch between the customer / merchant / admin demo views, alter balances, or bypass client-side checks using browser developer tools. The role selector is navigation for a UI demonstration, not access control.

The OTP and KYC screens are simulated. The displayed OTP is a fixed demo value, ID upload is a timed UI effect, and the app must not be used to submit real identity data. The fraud checks are deterministic client-side examples and do not provide fraud prevention.

**Never enter or store real passwords, bank account details, card numbers, payment credentials, identity documents, API keys, or other sensitive personal or financial information.**

The persisted-state parser validates the shape and numeric bounds of browser data to reduce malformed-state crashes. It cannot make browser storage trustworthy and does not replace server-side validation.

## Reporting a vulnerability

Do not publish exploitable details in a public issue. Contact the maintainer privately through the contact options on the maintainer's GitHub profile. Include the affected path, impact, reproducible steps, and a suggested mitigation where possible.

## Security expectations for contributors

- Use synthetic data only.
- Never commit secrets, private keys, tokens, credentials, or real financial / identity data.
- Keep workflow actions pinned to reviewed commit SHAs.
- Review CDN dependencies and update their pinned versions deliberately.
- Do not add unsafe-eval or a blanket inline-script CSP exception to make a dependency work.
- Do not describe client-side simulation as authentication, KYC, AML, fraud prevention, or a real payment.

## Automated checks

Pull requests run JavaScript syntax checks, unit tests for persisted-state validation, and a TruffleHog scan across the Git history. These checks reduce risk but are not proof that the application has no vulnerabilities.

## Supported version

The active development branch is main.
