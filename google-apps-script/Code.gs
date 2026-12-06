/**
 * ============================================================================
 * GOOGLE APPS SCRIPT - NHẬN ĐƠN HÀNG TỰ ĐỘNG CHO GIAN HÀNG GÂY QUỸ THEPLAPE
 * ============================================================================
 * Tính năng:
 * 1. Tự động tạo trang tính "DonHang_ThePlape" với tiêu đề đẹp & cột checkbox theo dõi.
 * 2. Dùng LockService tránh trùng/mất dòng khi nhiều bạn đặt hàng cùng lúc.
 * 3. Tự động gửi Gmail thông báo ngay cho Ban Tổ Chức mỗi khi có đơn mới.
 * 4. (Tùy chọn) Tự động gửi Email xác nhận đơn hàng về cho người mua.
 */

// ================= CẤU HÌNH CỦA BAN TỔ CHỨC =================
const CONFIG = {
  // Tên sheet lưu đơn hàng (tự động tạo nếu chưa có)
  SHEET_NAME: 'DonHang_ThePlape',

  // Danh sách email BTC nhận thông báo ngay lập tức (ngăn cách bằng dấu phẩy)
  BTC_NOTIFY_EMAILS: 'theplape@gmail.com',

  // Bật true nếu muốn tự động gửi email xác nhận cho chính bạn học sinh vừa đặt hàng
  SEND_BUYER_CONFIRMATION: true,

  // Thông tin thanh toán hiển thị trong email xác nhận gửi người mua
  BANK_NAME: 'BIDV',
  BANK_ACCOUNT: '8817902750',
  BANK_OWNER: 'Phùng Vũ Thanh Thủy',
  CASH_LOCATION: 'Phòng 17 - 11 Văn, dãy D'
};

/**
 * Nhận yêu cầu POST từ website (OrderService.js)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);

    const sheet = getOrCreateOrderSheet_();
    const buyer = data.buyer || {};
    const itemsList = Array.isArray(data.items) ? data.items : [];

    const itemsText =
      data.itemsSummary ||
      itemsList.map((i) => `${i.name} x${i.quantity} (${formatVND_(i.subtotal)})`).join(' | ');

    const submittedAt =
      data.submittedAtVN ||
      Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm:ss dd/MM/yyyy');

    const isCash = data.paymentMethod === 'cash';
    const paymentStatus = isCash ? 'Chờ thu tiền mặt' : 'Chờ kiểm tra CK';

    const rowData = [
      data.orderCode || '',
      submittedAt,
      buyer.fullName || '',
      buyer.className || '',
      buyer.facebookUrl || '',
      buyer.email || '',
      itemsText,
      Number(data.totalQuantity || 0),
      Number(data.totalAmount || 0),
      data.paymentMethodLabel || (isCash ? 'Tiền mặt' : 'Chuyển khoản BIDV'),
      data.transferContent || '',
      buyer.note || '',
      paymentStatus,
      false // Cột checkbox "Đã giao hàng"
    ];

    sheet.appendRow(rowData);

    // Định dạng cột tiền và cột checkbox cho dòng mới thêm
    const lastRow = sheet.getLastRow();
    sheet.getRange(lastRow, 9).setNumberFormat('#,##0"đ"');
    sheet.getRange(lastRow, 14).insertCheckboxes();

    // Gửi email thông báo chủ động cho BTC
    sendBtcNotificationEmail_(data, submittedAt, itemsText);

    // Gửi email xác nhận cho người mua (nếu bật)
    if (CONFIG.SEND_BUYER_CONFIRMATION && buyer.email) {
      sendBuyerConfirmationEmail_(data, submittedAt, itemsText);
    }

    return buildJsonResponse_({
      ok: true,
      orderCode: data.orderCode || '',
      message: 'Đã lưu đơn hàng thành công'
    });
  } catch (err) {
    return buildJsonResponse_({
      ok: false,
      error: String(err)
    });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Endpoint GET để kiểm tra nhanh Web App đã hoạt động chưa khi mở trực tiếp link
 */
function doGet() {
  return buildJsonResponse_({
    ok: true,
    service: 'ThePlape Fundraiser Order Receiver',
    status: 'active'
  });
}

/**
 * Tạo sheet lưu đơn hàng và định dạng tiêu đề nếu chưa tồn tại
 */
function getOrCreateOrderSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_NAME);
    const headers = [
      'Mã đơn',
      'Thời gian đặt',
      'Họ và tên',
      'Lớp / Trường',
      'Link Facebook',
      'Email',
      'Chi tiết vật phẩm',
      'Tổng SL',
      'Tổng tiền',
      'Hình thức thanh toán',
      'Nội dung CK',
      'Lời nhắn',
      'Trạng thái thanh toán',
      'Đã giao hàng'
    ];

    sheet.appendRow(headers);
    sheet.setFrozenRows(1);

    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange
      .setBackground('#770201')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    // Đặt độ rộng cột dễ nhìn
    const widths = [110, 155, 180, 210, 220, 200, 300, 75, 115, 185, 220, 220, 150, 105];
    widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
  }

  return sheet;
}

/**
 * Gửi email thông báo ngay cho Ban Tổ Chức khi có đơn mới
 */
function sendBtcNotificationEmail_(data, submittedAt, itemsText) {
  if (!CONFIG.BTC_NOTIFY_EMAILS) return;
  const buyer = data.buyer || {};
  const totalFormatted = data.totalAmountFormatted || formatVND_(data.totalAmount);

  const subject = `[THEPLAPE] Đơn gây quỹ mới ${data.orderCode} - ${buyer.fullName} (${totalFormatted})`;

  const htmlBody = `
    <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 620px; margin: 0 auto; border: 1px solid #d9a441; border-radius: 12px; overflow: hidden;">
      <div style="background: #770201; color: #ffffff; padding: 20px 24px;">
        <div style="font-size: 12px; letter-spacing: 2px; color: #f8df9d; text-transform: uppercase;">Gian Hàng Gây Quỹ · ThePlape</div>
        <h2 style="margin: 6px 0 0; font-size: 22px;">Có đơn đặt hàng mới: ${escapeHtml_(data.orderCode)}</h2>
      </div>
      <div style="padding: 20px 24px; background: #fffdf9; color: #2b1111; line-height: 1.6;">
        <p><strong>Thời gian:</strong> ${escapeHtml_(submittedAt)}</p>
        <p><strong>Họ và tên:</strong> ${escapeHtml_(buyer.fullName)}</p>
        <p><strong>Lớp / Trường:</strong> ${escapeHtml_(buyer.className)}</p>
        <p><strong>Facebook:</strong> <a href="${escapeHtml_(buyer.facebookUrl)}">${escapeHtml_(buyer.facebookUrl)}</a></p>
        <p><strong>Email:</strong> ${escapeHtml_(buyer.email)}</p>
        <hr style="border: none; border-top: 1px solid #ebd7b2; margin: 14px 0;" />
        <p><strong>Vật phẩm (${Number(data.totalQuantity || 0)} món):</strong><br/>${escapeHtml_(itemsText)}</p>
        <p style="font-size: 18px; color: #770201;"><strong>Tổng cộng: ${escapeHtml_(totalFormatted)}</strong></p>
        <p><strong>Hình thức thanh toán:</strong> ${escapeHtml_(data.paymentMethodLabel || data.paymentMethod)}</p>
        <p><strong>Nội dung CK gợi ý:</strong> <code>${escapeHtml_(data.transferContent || '')}</code></p>
        ${buyer.note ? `<p><strong>Lời nhắn:</strong> <em>${escapeHtml_(buyer.note)}</em></p>` : ''}
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to: CONFIG.BTC_NOTIFY_EMAILS,
    subject,
    htmlBody
  });
}

/**
 * Gửi email xác nhận tự động cho bạn học sinh vừa đặt hàng
 */
function sendBuyerConfirmationEmail_(data, submittedAt, itemsText) {
  const buyer = data.buyer || {};
  const totalFormatted = data.totalAmountFormatted || formatVND_(data.totalAmount);
  const isCash = data.paymentMethod === 'cash';

  const paymentGuide = isCash
    ? `<p>Bạn vui lòng thanh toán tiền mặt trực tiếp cho <strong>${CONFIG.BANK_OWNER}</strong> tại <strong>${CONFIG.CASH_LOCATION}</strong> (hoặc tại Gian hàng Offline Tầng 1, sảnh A từ 22/12 – 25/12).</p>`
    : `<p>Nếu bạn chưa chuyển khoản, vui lòng chuyển vào tài khoản:<br/>
       • Ngân hàng: <strong>${CONFIG.BANK_NAME}</strong><br/>
       • Số tài khoản: <strong>${CONFIG.BANK_ACCOUNT}</strong><br/>
       • Chủ tài khoản: <strong>${CONFIG.BANK_OWNER}</strong><br/>
       • Nội dung CK: <strong>${escapeHtml_(data.transferContent || '')}</strong></p>`;

  const subject = `[ThePlape] Xác nhận đơn hàng gây quỹ ${data.orderCode} ❄`;

  const htmlBody = `
    <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 620px; margin: 0 auto; border: 1px solid #d9a441; border-radius: 12px; overflow: hidden;">
      <div style="background: #770201; color: #ffffff; padding: 22px 24px; text-align: center;">
        <div style="font-size: 12px; letter-spacing: 2px; color: #f8df9d; text-transform: uppercase;">ThePlape · CLB Sự Kiện Chuyên Lê Quý Đôn Gia Lai</div>
        <h2 style="margin: 8px 0 0;">Cảm ơn ${escapeHtml_(buyer.fullName)} đã chung tay gây quỹ!</h2>
      </div>
      <div style="padding: 22px 24px; background: #fffdf9; color: #2b1111; line-height: 1.65;">
        <p>Đơn hàng của bạn đã được Ban Tổ Chức ghi nhận thành công lúc <strong>${escapeHtml_(submittedAt)}</strong>.</p>
        <p><strong>Mã đơn hàng:</strong> <span style="background: #f8df9d; color: #4f0100; padding: 2px 8px; border-radius: 6px; font-weight: bold;">${escapeHtml_(data.orderCode)}</span></p>
        <p><strong>Chi tiết vật phẩm:</strong><br/>${escapeHtml_(itemsText)}</p>
        <p style="font-size: 18px; color: #770201;"><strong>Tổng giá trị gây quỹ: ${escapeHtml_(totalFormatted)}</strong></p>
        <hr style="border: none; border-top: 1px solid #ebd7b2; margin: 14px 0;" />
        ${paymentGuide}
        <p style="margin-top: 16px; color: #6b4b4b; font-style: italic;">Chúc bạn một mùa Giáng sinh thật ấm áp và hạnh phúc nhé! — ThePlape Event Club</p>
      </div>
    </div>
  `;

  try {
    MailApp.sendEmail({
      to: buyer.email,
      subject,
      htmlBody
    });
  } catch (err) {
    // Không làm hỏng đơn hàng nếu email người mua sai định dạng hoặc hết quota
    Logger.log('Không gửi được email xác nhận cho người mua: ' + err);
  }
}

function buildJsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function formatVND_(num) {
  return Number(num || 0).toLocaleString('vi-VN') + 'đ';
}

function escapeHtml_(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * HÀM CHẠY THỬ (Bấm nút Run trong Apps Script để cấp quyền Gmail & Sheets trước khi Deploy)
 */
function testSendSampleOrder() {
  const sampleEvent = {
    postData: {
      contents: JSON.stringify({
        orderCode: 'TP12-TEST',
        submittedAtVN: Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm:ss dd/MM/yyyy'),
        paymentMethod: 'bank',
        paymentMethodLabel: 'Chuyển khoản BIDV (Phùng Vũ Thanh Thủy)',
        transferContent: 'THEPLAPE TP12-TEST NGUYEN MINH AN A2K27',
        totalQuantity: 2,
        totalAmount: 65000,
        totalAmountFormatted: '65.000đ',
        itemsSummary: 'Móc khóa mica x1 (15.000đ) | Combo 1 · Ấm Áp x1 (50.000đ)',
        buyer: {
          fullName: 'Nguyễn Minh An (Đơn Test)',
          className: 'A2K27 - THPT chuyên Lê Quý Đôn',
          facebookUrl: 'https://www.facebook.com/theplapeeventclub',
          email: CONFIG.BTC_NOTIFY_EMAILS.split(',')[0].trim(),
          note: 'Đơn chạy thử kết nối Google Sheets + Gmail'
        },
        items: [
          { name: 'Móc khóa mica', quantity: 1, subtotal: 15000 },
          { name: 'Combo 1 · Ấm Áp', quantity: 1, subtotal: 50000 }
        ]
      })
    }
  };

  const result = doPost(sampleEvent);
  Logger.log(result.getContent());
}
