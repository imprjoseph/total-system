/**
 * 帳號資料併入公司系統（impr-office）資料庫後，這個服務只負責轉送：其他系統仍呼叫原本的網址。
 *
 * 切換由公司系統的「系統設定 → 帳號資料」發動（merge.info 取得來源表、merge.enable 開始轉送），只有帳號管理員能用。
 * 還原：在專案設定的指令碼屬性刪掉 FORWARD，就回到使用本試算表的 accounts 分頁。
 */
// 寫死網址，不從請求帶入：轉送的內容有密碼，不能讓呼叫的人決定送去哪裡。
const OFFICE_API_ = 'https://script.google.com/macros/s/AKfycbzdfMxvFuFmGmbafm9HtfSscsBU-OWYdFNrD-f7azSzQQEMwxtzvDAEm8NaR_5eMM0L7w/exec';

function forwarding_() {
  return PropertiesService.getScriptProperties().getProperty('FORWARD') === '1';
}

function forward_(body) {
  let text;
  try {
    text = UrlFetchApp.fetch(OFFICE_API_, {
      method: 'post', contentType: 'text/plain', payload: JSON.stringify({ action: 'auth', auth: body, proxied: true }), muteHttpExceptions: true,
    }).getContentText();
    JSON.parse(text);
  } catch (e) {
    return json_(fail_('INTERNAL', '帳號中心暫時無法使用，請稍後再試'));
  }
  return ContentService.createTextOutput(text).setMimeType(ContentService.MimeType.JSON);
}

function mergeInfo_(token) {
  requireAdmin_(token);
  return { sheetId: SpreadsheetApp.getActiveSpreadsheet().getId(), sheetName: SHEET_NAME };
}

function mergeEnable_(token) {
  requireAdmin_(token);
  assertOfficeReachable_();
  PropertiesService.getScriptProperties().setProperty('FORWARD', '1');
  return { forwarding: true };
}

function assertOfficeReachable_() {
  const res = JSON.parse(UrlFetchApp.fetch(OFFICE_API_, { muteHttpExceptions: true }).getContentText());
  if (!res.ok) throw new Error('公司系統沒有正常回應');
}

/** 管理者在編輯器執行一次：同意「連線到外部服務」的授權。只測試連線，不會切換。 */
function authorizeForward() {
  assertOfficeReachable_();
  console.log('授權完成，可以連到公司系統。目前還沒有切換，登入照舊。');
}
