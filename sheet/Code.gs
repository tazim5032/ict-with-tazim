// ICT with Tazim: saves each website registration as a row in this Google Sheet.
// Setup: Extensions > Apps Script, paste this file, Deploy > New deployment > Web app,
// Execute as: Me, Who has access: Anyone. Put the /exec URL in SHEET_URL in app.js.

const TAB = 'ভর্তি';
const HEAD = ['সময়', 'কোর্স', 'ছাত্র/ছাত্রী', 'প্রস্তুতি', 'নাম', 'মোবাইল', 'অভিভাবকের মোবাইল', 'স্কুল/কলেজ', 'HSC বছর', 'ফি প্ল্যান', 'কল করা হয়েছে?'];
const KEYS = ['course', 'batch', 'level', 'name', 'phone', 'guardian', 'college', 'year', 'plan'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(TAB) || ss.insertSheet(TAB, 0);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEAD);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, HEAD.length).setFontWeight('bold').setBackground('#ffe14d');
    }
    const p = (e && e.parameter) || {};
    // Clip long input and stop cell formulas (a value starting with = + - @ is stored as text).
    const clean = v => String(v || '').slice(0, 120).replace(/^[=+\-@]/, "'$&");
    const row = [new Date()].concat(KEYS.map(k => clean(p[k])), ['']);
    sh.appendRow(row);
    sh.getRange(sh.getLastRow(), HEAD.length).insertCheckboxes();
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput('ICT with Tazim registration endpoint is running.');
}
