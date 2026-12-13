/**
 * ============================================================================
 * GOOGLE APPS SCRIPT - NHẬN ĐƠN HÀNG & QUẢN LÝ VÒNG QUAY MAY MẮN THEPLAPE
 * ============================================================================
 * Tính năng:
 * 1. Nhận đơn hàng -> lưu tự động vào tab "DonHang_ThePlape" + gửi Gmail BTC & người mua.
 * 2. Xác thực lượt quay Minigame (action: 'verify_spin') -> kiểm tra mã đơn tồn tại
 *    trong DonHang_ThePlape & mỗi đơn chỉ được 01 lượt quay (+1 nếu trúng Thêm Lượt Quay).
 * 3. Lưu kết quả trúng thưởng (action: 'record_spin') -> ghi vào tab "TrungThuong_ThePlape"
 *    kèm Mã nhận quà GIFT-XXXX, ô tích "Đã trao quà" và gửi Gmail báo BTC khi có người trúng quà.
 */

// ================= CẤU HÌNH CỦA BAN TỔ CHỨC =================
const CONFIG = {
  // Tên 2 trang tính (tự động tạo nếu chưa có)
  ORDER_SHEET_NAME: 'DonHang_ThePlape',
  SPIN_SHEET_NAME: 'TrungThuong_ThePlape',

  // Danh sách email BTC nhận thông báo ngay lập tức (ngăn cách bằng dấu phẩy)
  BTC_NOTIFY_EMAILS: 'theplape@gmail.com, trankimtuyen4869@gmail.com, congchuanguonha@gmail.com',

  // Bật true nếu muốn tự động gửi email xác nhận cho chính bạn học sinh vừa đặt hàng
  SEND_BUYER_CONFIRMATION: true,

  // Thông tin thanh toán hiển thị trong email xác nhận gửi người mua
  BANK_NAME: 'BIDV',
  BANK_ACCOUNT: '8817902750',
  BANK_OWNER: 'Phùng Vũ Thanh Thủy',
  CASH_LOCATION: 'Phòng 17 - 11 Văn, dãy D'
};

/**
 * Nhận yêu cầu POST từ website (OrderService.js & MinigameService.js)
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const data = JSON.parse(rawBody);
    const action = data.action || 'create_order';

    if (action === 'verify_spin') {
      return handleVerifySpin_(data);
    }

    if (action === 'record_spin') {
      return handleRecordSpin_(data);
    }

    return handleCreateOrder_(data);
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
 * Endpoint GET để kiểm tra nhanh Web App đã hoạt động chưa
 */
function doGet() {
  return buildJsonResponse_({
    ok: true,
    service: 'ThePlape Fundraiser Order & Minigame Receiver',
    status: 'active'
  });
}

// ============================================================================
// 1. XỬ LÝ ĐẶT HÀNG (DonHang_ThePlape)
// ============================================================================
function handleCreateOrder_(data) {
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

  const lastRow = sheet.getLastRow();
  sheet.getRange(lastRow, 9).setNumberFormat('#,##0"đ"');
  sheet.getRange(lastRow, 14).insertCheckboxes();

  sendBtcNotificationEmail_(data, submittedAt, itemsText);

  if (CONFIG.SEND_BUYER_CONFIRMATION && buyer.email) {
    sendBuyerConfirmationEmail_(data, submittedAt, itemsText);
  }

  return buildJsonResponse_({
    ok: true,
    orderCode: data.orderCode || '',
    message: 'Đã lưu đơn hàng thành công'
  });
}

// ============================================================================
// 2. XÁC THỰC LƯỢT QUAY MINIGAME (verify_spin)
// ============================================================================
function handleVerifySpin_(data) {
  const orderCode = String(data.orderCode || '').trim().toUpperCase();
  if (!orderCode) {
    return buildJsonResponse_({
      ok: false,
      reason: 'empty',
      message: 'Vui lòng nhập mã đơn hàng hợp lệ.'
    });
  }

  const orderInfo = findOrderByCode_(orderCode);
  if (!orderInfo) {
    return buildJsonResponse_({
      ok: false,
      reason: 'not_found',
      message: 'Không tìm thấy mã đơn hàng này trong hệ thống. Hãy đặt hàng trước để nhận lượt quay nhé!'
    });
  }

  const spinStats = getSpinStatsForOrder_(orderCode);
  if (spinStats.remainingSpins <= 0) {
    return buildJsonResponse_({
      ok: false,
      reason: 'already_used',
      message: `Mã đơn ${orderCode} đã sử dụng hết lượt quay rồi!`,
      existingClaim: spinStats.latestClaim
    });
  }

  return buildJsonResponse_({
    ok: true,
    orderCode,
    remainingSpins: spinStats.remainingSpins,
    buyer: orderInfo,
    message: `Xác thực thành công! Bạn có ${spinStats.remainingSpins} lượt quay nhận quà.`
  });
}

// ============================================================================
// 3. LƯU KẾT QUẢ TRÚNG THƯỞNG MINIGAME (record_spin -> TrungThuong_ThePlape)
// ============================================================================
function handleRecordSpin_(data) {
  const orderCode = String(data.orderCode || '').trim().toUpperCase();
  const reward = data.reward || {};
  const buyer = data.buyer || {};

  if (!orderCode) {
    return buildJsonResponse_({ ok: false, error: 'Thiếu mã đơn hàng.' });
  }

  // Kiểm tra lại phía server để chống gian lận
  const orderInfo = findOrderByCode_(orderCode);
  if (!orderInfo) {
    return buildJsonResponse_({ ok: false, error: 'Mã đơn hàng không tồn tại.' });
  }

  const spinStats = getSpinStatsForOrder_(orderCode);
  if (spinStats.remainingSpins <= 0) {
    return buildJsonResponse_({ ok: false, error: 'Mã đơn đã hết lượt quay.' });
  }

  const spinSheet = getOrCreateSpinSheet_();
  const submittedAt =
    data.submittedAtVN ||
    Utilities.formatDate(new Date(), 'Asia/Ho_Chi_Minh', 'HH:mm:ss dd/MM/yyyy');

  const isPhysical = Boolean(reward.isPhysicalPrize);
  const grantsExtra = Boolean(reward.grantsExtraSpin);
  const claimCode = isPhysical ? String(data.claimCode || '').trim() : '';
  const typeLabel = grantsExtra
    ? 'Thêm lượt quay (+1)'
    : isPhysical
    ? 'Quà vật lý (Cần trao)'
    : 'Lời chúc';

  const rowData = [
    claimCode || '—',
    submittedAt,
    orderCode,
    orderInfo.fullName || buyer.fullName || '',
    orderInfo.className || buyer.className || '',
    orderInfo.email || buyer.email || '',
    reward.label || '',
    typeLabel,
    !isPhysical // Checkbox "Đã trao quà": lời chúc tự tích sẵn true, quà vật lý để false chờ BTC trao
  ];

  spinSheet.appendRow(rowData);
  const lastRow = spinSheet.getLastRow();
  spinSheet.getRange(lastRow, 9).insertCheckboxes();

  // Nếu trúng quà vật lý, gửi email thông báo ngay cho BTC
  if (isPhysical && CONFIG.BTC_NOTIFY_EMAILS) {
    sendBtcPrizeEmail_({
      claimCode,
      submittedAt,
      orderCode,
      buyer: orderInfo,
      rewardLabel: reward.label || ''
    });
  }

  return buildJsonResponse_({
    ok: true,
    claimCode,
    orderCode,
    message: 'Đã lưu kết quả vòng quay thành công'
  });
}

// ============================================================================
// HÀM TIỆN ÍCH SHEET
// ============================================================================
function getOrCreateOrderSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.ORDER_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.ORDER_SHEET_NAME);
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

    sheet
      .getRange(1, 1, 1, headers.length)
      .setBackground('#770201')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    const widths = [110, 155, 180, 210, 220, 200, 300, 75, 115, 185, 220, 220, 150, 105];
    widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
  }

  return sheet;
}

function getOrCreateSpinSheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(CONFIG.SPIN_SHEET_NAME);

  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SPIN_SHEET_NAME);
    const headers = [
      'Mã nhận quà',
      'Thời gian quay',
      'Mã đơn hàng',
      'Họ và tên',
      'Lớp / Trường',
      'Email',
      'Phần thưởng',
      'Phân loại',
      'Đã trao quà'
    ];

    sheet.appendRow(headers);
    sheet.setFrozenRows(1);

    sheet
      .getRange(1, 1, 1, headers.length)
      .setBackground('#770201')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    const widths = [120, 155, 115, 185, 210, 200, 260, 160, 105];
    widths.forEach((w, idx) => sheet.setColumnWidth(idx + 1, w));
  }

  return sheet;
}

function findOrderByCode_(orderCode) {
  const sheet = getOrCreateOrderSheet_();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;

  const rows = sheet.getRange(2, 1, lastRow - 1, 6).getValues();
  for (let i = rows.length - 1; i >= 0; i--) {
    const code = String(rows[i][0] || '').trim().toUpperCase();
    if (code === orderCode) {
      return {
        orderCode: code,
        fullName: String(rows[i][2] || ''),
        className: String(rows[i][3] || ''),
        facebookUrl: String(rows[i][4] || ''),
        email: String(rows[i][5] || '')
      };
    }
  }
  return null;
}

function getSpinStatsForOrder_(orderCode) {
  const sheet = getOrCreateSpinSheet_();
  const lastRow = sheet.getLastRow();
  let allowedSpins = 1;
  let usedSpins = 0;
  let latestClaim = null;

  if (lastRow >= 2) {
    const rows = sheet.getRange(2, 1, lastRow - 1, 8).getValues();
    for (let i = 0; i < rows.length; i++) {
      const code = String(rows[i][2] || '').trim().toUpperCase();
      if (code === orderCode) {
        usedSpins += 1;
        const typeLabel = String(rows[i][7] || '');
        if (typeLabel.indexOf('Thêm lượt') !== -1) {
          allowedSpins += 1;
        }
        latestClaim = {
          claimCode: rows[i][0] === '—' ? '' : String(rows[i][0] || ''),
          spunAt: String(rows[i][1] || ''),
          rewardLabel: String(rows[i][6] || '')
        };
      }
    }
  }

  return {
    allowedSpins,
    usedSpins,
    remainingSpins: Math.max(0, allowedSpins - usedSpins),
    latestClaim
  };
}

// ============================================================================
// HÀM GỬI EMAIL THÔNG BÁO
// ============================================================================
function getValidEmailList_(rawEmails) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return String(rawEmails || '')
    .split(',')
    .map((e) => e.trim())
    .filter((e) => emailRegex.test(e))
    .join(', ');
}

function sendBtcNotificationEmail_(data, submittedAt, itemsText) {
  const recipients = getValidEmailList_(CONFIG.BTC_NOTIFY_EMAILS);
  if (!recipients) return;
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
        ${buyer.note ? `<p><strong>Ghi chú / Mẫu Combo:</strong> <em>${escapeHtml_(buyer.note)}</em></p>` : ''}
      </div>
    </div>
  `;

  try {
    MailApp.sendEmail({
      to: recipients,
      subject,
      htmlBody
    });
  } catch (err) {
    Logger.log('Không gửi được email thông báo BTC: ' + err);
  }
}

function sendBtcPrizeEmail_({ claimCode, submittedAt, orderCode, buyer, rewardLabel }) {
  const recipients = getValidEmailList_(CONFIG.BTC_NOTIFY_EMAILS);
  if (!recipients) return;

  const subject = `[THEPLAPE MINIGAME] ${buyer.fullName} trúng "${rewardLabel}" (${claimCode})`;
  const htmlBody = `
    <div style="font-family: Georgia, 'Times New Roman', serif; max-width: 600px; margin: 0 auto; border: 1px solid #d9a441; border-radius: 12px; overflow: hidden;">
      <div style="background: #770201; color: #ffffff; padding: 18px 24px;">
        <div style="font-size: 12px; letter-spacing: 2px; color: #f8df9d; text-transform: uppercase;">Vòng Quay May Mắn · ThePlape</div>
        <h2 style="margin: 6px 0 0;">Có bạn trúng quà: ${escapeHtml_(claimCode)}</h2>
      </div>
      <div style="padding: 18px 24px; background: #fffdf9; color: #2b1111; line-height: 1.6;">
        <p><strong>Phần thưởng:</strong> <span style="color: #770201; font-weight: bold;">${escapeHtml_(rewardLabel)}</span></p>
        <p><strong>Mã nhận quà:</strong> <code>${escapeHtml_(claimCode)}</code></p>
        <p><strong>Mã đơn hàng:</strong> ${escapeHtml_(orderCode)}</p>
        <p><strong>Người trúng:</strong> ${escapeHtml_(buyer.fullName)} (${escapeHtml_(buyer.className)})</p>
        <p><strong>Thời gian quay:</strong> ${escapeHtml_(submittedAt)}</p>
        <p style="font-size: 13px; color: #6b4b4b;">Kết quả đã được lưu vào tab <strong>TrungThuong_ThePlape</strong> trên Google Sheets. Khi bạn đến nhận quà, BTC chỉ cần đối chiếu mã và tích ô <em>Đã trao quà</em>.</p>
      </div>
    </div>
  `;

  try {
    MailApp.sendEmail({
      to: recipients,
      subject,
      htmlBody
    });
  } catch (err) {
    Logger.log('Không gửi được email báo trúng thưởng: ' + err);
  }
}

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
        <p><strong>Mã đơn hàng:</strong> <span style="background: #f8df9d; color: #4f0100; padding: 2px 8px; border-radius: 6px; font-weight: bold;">${escapeHtml_(data.orderCode)}</span> (dùng mã này để mở khóa <strong>01 lượt quay Vòng Quay May Mắn</strong> trên website!)</p>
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
          note: 'Móc khóa mica: S1; Vòng tay handmade: S1'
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
