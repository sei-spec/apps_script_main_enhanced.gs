#!/usr/bin/env node
/**
 * Hello-world demo: simulates a form submission through onFormSubmit logic.
 */
import { strict as assert } from 'node:assert';

const SHEET_NAME = '欠員確認ログ';

const rows = [];
const logs = [];
const emails = [];

const sheet = { appendRow: (row) => rows.push(row) };
const ss = {
  getSheetByName: (name) => (name === SHEET_NAME ? sheet : null),
  insertSheet: (name) => sheet,
};

function onFormSubmit(e, notifyEmail) {
  const activeSheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  const timestamp = new Date();
  const clientName = (e && e.values && e.values[0]) || '';
  const personName = (e && e.values && e.values[1]) || '';
  const category = (e && e.values && e.values[2]) || '';
  const detail = (e && e.values && e.values[3]) || '';

  activeSheet.appendRow([timestamp, clientName, personName, category, detail]);

  const subject = '【自動通知】欠員確認フォームに回答がありました';
  if (notifyEmail && notifyEmail !== 'your@example.com') {
    emails.push({ to: notifyEmail, subject });
  } else {
    logs.push('メール送信先(NOTIFY_EMAIL)が未設定です: ' + subject);
  }
}

console.log('=== Hello World: 欠員確認フォーム送信シミュレーション ===\n');

const formData = {
  values: ['株式会社デモ', '佐藤花子', '欠員', '2名不足（6/10〜）'],
};

onFormSubmit(formData, 'your@example.com');

console.log('フォーム回答:');
formData.values.forEach((v, i) => console.log(`  [${i}] ${v}`));

console.log('\nスプレッドシート「欠員確認ログ」に追加された行:');
const row = rows[0];
console.log(`  日時: ${row[0].toISOString()}`);
console.log(`  派遣先: ${row[1]}`);
console.log(`  担当者: ${row[2]}`);
console.log(`  区分: ${row[3]}`);
console.log(`  詳細: ${row[4]}`);

console.log('\nメール通知:');
console.log(`  ${logs[0]}`);

assert.equal(rows.length, 1);
assert.equal(emails.length, 0);

console.log('\n✓ シミュレーション成功 — 開発環境は正常に動作しています。');
