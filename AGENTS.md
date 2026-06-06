# AGENTS.md

## Project overview

Single-file Google Apps Script (`apps_script_main_enhanced.gs`) for a staff shortage confirmation form. Production runs entirely in Google Workspace (Forms → Sheets + Gmail). Local development uses Node.js tooling for validation, lint, and logic simulation.

## Cursor Cloud specific instructions

### Services

| Service | Required locally | Notes |
|---------|------------------|-------|
| Node.js dev tooling | Yes | `npm install` then `npm run check` |
| Google Apps Script (cloud) | For full E2E only | Requires Google account + clasp login; not available in Cloud Agent VM without user credentials |

There is no local web server, Docker, or database. Do not run `npm run dev` — it does not exist.

### Standard commands

See `package.json` scripts:

- **Lint:** `npm run lint`
- **Tests:** `npm run test` (local simulation; no Google APIs)
- **Full local check:** `npm run check` (= validate + lint + test)
- **Deploy to GAS:** copy `.clasp.json.example` → `.clasp.json`, set `scriptId`, then `npm run clasp:push` (requires prior `npm run clasp:login` outside headless environments)

### Gotchas

- `.clasp.json` is gitignored; use `.clasp.json.example` as the template.
- `NOTIFY_EMAIL` defaults to `your@example.com`; email is skipped until changed in the `.gs` file.
- ESLint uses `eslint-plugin-googleappsscript`; GAS globals (`SpreadsheetApp`, `MailApp`, `Logger`) are declared in `.eslintrc.json`.
- The simulation tests in `tests/simulation.test.mjs` mirror script logic locally — if you change `onFormSubmit` in the `.gs` file, update the test mirror to match.

### Hello-world verification (local)

```bash
npm run check
```

Expected: validation passes, lint clean, 5 tests pass.

### Hello-world verification (Google Workspace)

Run `mainTest()` in the Apps Script editor, or submit a linked Google Form and confirm a row appears in sheet `欠員確認ログ`.
