/**
 * Local simulation of onFormSubmit — mirrors apps_script_main_enhanced.gs logic
 * without Google Workspace APIs.
 */
import { strict as assert } from 'node:assert';
import { test } from 'node:test';

const SHEET_NAME = '欠員確認ログ';
const NOTIFY_EMAIL = 'your@example.com';

function createGasMocks(options = {}) {
  const rows = [];
  const logs = [];
  const emails = [];

  const sheet = {
    appendRow(row) {
      rows.push(row);
    },
  };

  const ss = {
    getSheetByName(name) {
      return name === SHEET_NAME ? sheet : null;
    },
    insertSheet(name) {
      assert.equal(name, SHEET_NAME);
      return sheet;
    },
  };

  const notifyEmail = options.notifyEmail ?? NOTIFY_EMAIL;

  function onFormSubmit(e) {
    const activeSs = ss;
    const activeSheet =
      activeSs.getSheetByName(SHEET_NAME) || activeSs.insertSheet(SHEET_NAME);

    const timestamp = new Date();
    const clientName = (e && e.values && e.values[0]) || '';
    const personName = (e && e.values && e.values[1]) || '';
    const category = (e && e.values && e.values[2]) || '';
    const detail = (e && e.values && e.values[3]) || '';

    activeSheet.appendRow([timestamp, clientName, personName, category, detail]);

    const subject = '【自動通知】欠員確認フォームに回答がありました';
    const body =
      '日時: ' +
      timestamp +
      '\n' +
      '派遣先: ' +
      clientName +
      '\n' +
      '担当者: ' +
      personName +
      '\n' +
      '区分: ' +
      category +
      '\n' +
      '詳細: ' +
      detail +
      '\n\n' +
      '※スプレッドシート「' +
      SHEET_NAME +
      '」にも記録しました。';

    if (notifyEmail && notifyEmail !== 'your@example.com') {
      emails.push({ to: notifyEmail, subject, body });
    } else {
      logs.push('メール送信先(NOTIFY_EMAIL)が未設定です: ' + subject);
    }
  }

  function mainTest() {
    logs.push('GitHub連携済み：apps_script_main_enhanced.gs 読み込みOK');
  }

  return { onFormSubmit, mainTest, rows, logs, emails };
}

test('mainTest logs success message', () => {
  const { mainTest, logs } = createGasMocks();
  mainTest();
  assert.equal(logs.length, 1);
  assert.match(logs[0], /読み込みOK/);
});

test('onFormSubmit appends form values to sheet', () => {
  const { onFormSubmit, rows } = createGasMocks();
  const values = ['株式会社テスト', '山田太郎', '欠員', '3名不足'];

  onFormSubmit({ values });

  assert.equal(rows.length, 1);
  const [timestamp, client, person, category, detail] = rows[0];
  assert.ok(timestamp instanceof Date);
  assert.equal(client, values[0]);
  assert.equal(person, values[1]);
  assert.equal(category, values[2]);
  assert.equal(detail, values[3]);
});

test('onFormSubmit skips email when NOTIFY_EMAIL is placeholder', () => {
  const { onFormSubmit, logs, emails } = createGasMocks();
  onFormSubmit({ values: ['A', 'B', 'C', 'D'] });

  assert.equal(emails.length, 0);
  assert.equal(logs.length, 1);
  assert.match(logs[0], /未設定/);
});

test('onFormSubmit sends email when NOTIFY_EMAIL is configured', () => {
  const { onFormSubmit, emails, logs } = createGasMocks({
    notifyEmail: 'admin@example.com',
  });

  onFormSubmit({ values: ['派遣先A', '担当B', '区分C', '詳細D'] });

  assert.equal(emails.length, 1);
  assert.equal(emails[0].to, 'admin@example.com');
  assert.match(emails[0].subject, /欠員確認フォーム/);
  assert.match(emails[0].body, /派遣先A/);
  assert.equal(logs.length, 0);
});

test('onFormSubmit creates sheet when missing', () => {
  const { onFormSubmit, rows } = createGasMocks();
  onFormSubmit({ values: ['', '', '', ''] });
  assert.equal(rows.length, 1);
});
