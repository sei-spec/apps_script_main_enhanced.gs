/**
 * apps_script_main_enhanced.gs
 * 欠員確認フォームからの回答をスプレッドシートに記録し、
 * 管理者にメール通知するシンプルなサンプルです。
 */

const SHEET_NAME = '欠員確認ログ';
const NOTIFY_EMAIL = 'your@example.com'; // ★あとで自社アドレスに変更

/**
 * Googleフォームと連携させる場合：
 * フォームの「回答」→「︙」→「スクリプトエディタ」から
 * この関数名 onFormSubmit をトリガーに設定します。
 */
function onFormSubmit(e) {
  const ss = SpreadsheetApp.getActive();
  const sheet =
    ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

  // e.values にはフォームの回答が配列で入ってきます
  // ここでは「派遣先名 / 担当者 / 区分 / 詳細」の4項目想定
  const timestamp = new Date();
  const clientName = (e && e.values && e.values[0]) || '';
  const personName = (e && e.values && e.values[1]) || '';
  const category   = (e && e.values && e.values[2]) || '';
  const detail     = (e && e.values && e.values[3]) || '';

  sheet.appendRow([
    timestamp,
    clientName,
    personName,
    category,
    detail
  ]);

  const subject = '【自動通知】欠員確認フォームに回答がありました';
  const body =
    '日時: ' + timestamp + '\n' +
    '派遣先: ' + clientName + '\n' +
    '担当者: ' + personName + '\n' +
    '区分: ' + category + '\n' +
    '詳細: ' + detail + '\n\n' +
    '※スプレッドシート「' + SHEET_NAME + '」にも記録しました。';

  if (NOTIFY_EMAIL && NOTIFY_EMAIL !== 'your@example.com') {
    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
  } else {
    Logger.log('メール送信先(NOTIFY_EMAIL)が未設定です: ' + subject);
  }
}

/**
 * 動作テスト用：GAS側で直接実行するとログだけ出ます。
 */
function mainTest() {
  Logger.log('GitHub連携済み：apps_script_main_enhanced.gs 読み込みOK');
}
