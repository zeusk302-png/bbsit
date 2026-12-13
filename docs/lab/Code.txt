// 수제 쿠키 모의 주문 전용입니다. 실제 판매나 개인정보 수집에 사용하지 마세요.
// 1. 빈 Google 스프레드시트에서 확장 프로그램 → Apps Script를 엽니다.
// 2. 이 코드로 교체하고 저장합니다. 함수 목록의 setup을 한 번 실행하고 권한을 확인합니다.
// 3. 학교 허용 시에만 웹 앱으로 새 배포합니다. 나로 실행, 모든 사용자 접근으로 설정합니다.
//    스프레드시트 자체는 비공개로 둡니다. 공개 주소를 알면 누구나 가짜 주문을 넣을 수 있습니다.
// 4. 웹 앱의 /exec 주소를 cookie.txt를 index.html로 저장한 후 SHEET_URL에 넣고 저장한 뒤 다시 배포합니다.
// 5. 초코칩 2개를 한 번만 주문하고 주문 탭 A:E에 1행, 금액 4000이 생기는지 확인합니다.
// 6. 수업 후 배포 관리에서 웹 앱을 보관처리합니다. 다음 반은 새 파일로 시작하세요.
//    연습 한도는 setup 실행 후 4시간과 주문 100건입니다. setup을 다시 실행해도 행은 유지됩니다.

const MENU = { '초코칩': 2000, '말차': 2500, '더블초코': 3000 };
const HEADERS = ['주문시각', '상품', '수량', '단가', '금액'];

function setup() {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = book.getSheetByName('주문') || book.insertSheet('주문');
  if (sheet.getLastRow() === 0) {
    sheet.getRange('A1:E1').setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.setColumnWidth(1, 180);
    sheet.getRange('A2:A101').setNumberFormat('@');
    sheet.getRange('C2:E101').setNumberFormat('0');
  } else if (!hasHeaders(sheet)) {
    throw new Error('주문 탭의 열이 다릅니다. 실습용 빈 스프레드시트에서 시작하세요.');
  }
  PropertiesService.getScriptProperties().setProperties({
    bookId: book.getId(),
    sheetId: String(sheet.getSheetId()),
    until: String(Date.now() + 4 * 60 * 60 * 1000)
  });
  book.setActiveSheet(sheet);
}

function hasHeaders(sheet) {
  const titles = sheet.getRange('A1:E1').getValues()[0];
  return HEADERS.every((title, i) => titles[i] === title);
}

// /exec 주소를 브라우저에서 열어도 새 주문은 생기지 않습니다.
function doGet() {
  return ContentService.createTextOutput('모의 주문 웹 앱입니다. 쿠키 페이지에서 한 번 주문한 뒤 주문 탭을 확인하세요.');
}

function doPost(e) {
  const data = e && e.parameter;
  if (!data || !Object.prototype.hasOwnProperty.call(MENU, data.product) ||
      !/^[1-5]$/.test(data.qty)) {
    return reply(false, '상품이나 수량을 확인하세요.');
  }
  const config = PropertiesService.getScriptProperties().getProperties();
  if (!config.bookId || !(Date.now() < Number(config.until))) {
    return reply(false, '실습 시간이 끝났습니다. 담당자가 setup을 다시 실행하세요.');
  }

  // 동시에 누른 주문도 서로 덮어쓰지 않도록 한 건씩 처리합니다.
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return reply(false, '주문이 몰렸습니다. 주문 탭부터 확인하세요.');
  try {
    const book = SpreadsheetApp.openById(config.bookId);
    const sheet = book.getSheetByName('주문');
    if (!sheet || String(sheet.getSheetId()) !== config.sheetId || !hasHeaders(sheet)) {
      return reply(false, '주문 탭과 열 이름을 확인하세요.');
    }
    const next = sheet.getLastRow() + 1;
    if (next > 101) return reply(false, '실습 주문 한도 100건에 도달했습니다.');
    const time = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
    const qty = Number(data.qty);
    const price = MENU[data.product]; // 브라우저가 보낸 가격이나 합계를 믿지 않습니다.
    sheet.getRange(next, 1, 1, 5).setValues([[time, data.product, qty, price, qty * price]]);
    SpreadsheetApp.flush();
    return reply(true, '저장했습니다.');
  } catch (error) {
    return reply(false, '기록 여부를 주문 탭에서 확인하세요.');
  } finally {
    lock.releaseLock();
  }
}

function reply(ok, message) {
  return ContentService.createTextOutput(JSON.stringify({ok, message}))
    .setMimeType(ContentService.MimeType.JSON);
}
