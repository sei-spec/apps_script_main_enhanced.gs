#!/usr/bin/env node
/**
 * Static validation for apps_script_main_enhanced.gs — no Google APIs required.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const GAS_FILE = resolve('apps_script_main_enhanced.gs');

const source = readFileSync(GAS_FILE, 'utf8');

const checks = [
  {
    name: 'SHEET_NAME constant',
    test: () => /const\s+SHEET_NAME\s*=\s*['"]欠員確認ログ['"]/.test(source),
  },
  {
    name: 'NOTIFY_EMAIL constant',
    test: () => /const\s+NOTIFY_EMAIL\s*=/.test(source),
  },
  {
    name: 'onFormSubmit function',
    test: () => /function\s+onFormSubmit\s*\(\s*e\s*\)/.test(source),
  },
  {
    name: 'mainTest function',
    test: () => /function\s+mainTest\s*\(\s*\)/.test(source),
  },
  {
    name: 'appendRow call (sheet logging)',
    test: () => /sheet\.appendRow\s*\(/.test(source),
  },
  {
    name: 'MailApp.sendEmail guard',
    test: () => /MailApp\.sendEmail/.test(source) && /your@example\.com/.test(source),
  },
];

let failed = 0;

console.log(`Validating ${GAS_FILE}\n`);

for (const { name, test } of checks) {
  const ok = test();
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (!ok) failed += 1;
}

if (failed > 0) {
  console.error(`\n${failed} check(s) failed.`);
  process.exit(1);
}

console.log('\nAll validation checks passed.');
