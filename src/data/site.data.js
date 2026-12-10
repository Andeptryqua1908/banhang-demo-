/**
 * site.data.js
 * Tập trung toàn bộ nội dung cấu hình của trang web (Thông tin CLB, Lịch trình,
 * Thanh toán, Hoạt động offline, Liên hệ, Bộ sticker).
 * Khi cần cập nhật thông tin mùa sau, chỉ cần chỉnh sửa tại file này.
 */
(function (ns) {
  const { TimelineEvent } = ns.Models;

  ns.Data.SiteConfig = {
    clubName: 'ThePlape',
    clubFullName: 'ThePlape - CLB Sự Kiện Chuyên Lê Quý Đôn Gia Lai',
    eventName: 'Gian hàng gây quỹ',
    eventSubtitle: 'Lan tỏa yêu thương · Sưởi ấm mùa đông',
    logoUrl: 'assets/images/logo-clb.png',
    introParagraph:
      '“Gian hàng gây quỹ” là hoạt động để các bạn học sinh góp phần chung tay gây quỹ bằng hình thức mua các vật phẩm. Thông qua đó, BTC mong muốn lan tỏa yêu thương, sẻ chia trong cộng đồng và mang đến một mùa đông ấm áp hơn cho những hoàn cảnh còn khó khăn. Từ ấy, tạo sự ổn định lâu dài, thu hút quan tâm của học sinh trong trường với CLB.',

    location: 'Tầng 1, sảnh A, THPT chuyên Lê Quý Đôn',

    timeline: [
      new TimelineEvent({
        id: 'open-order',
        dateLabel: '12 / 12',
        title: 'Mở đơn đặt hàng Online',
        description:
          'Chính thức mở cổng đặt trước các vật phẩm và combo gây quỹ. Đặt sớm để chọn những món quà Giáng sinh ưng ý nhất.',
        badge: 'Giai đoạn 01',
        isoDate: '2026-12-12',
        highlight: true
      }),
      new TimelineEvent({
        id: 'offline-booth',
        dateLabel: '22 / 12',
        title: 'Khai trương gian hàng Offline',
        description:
          'Ghé trực tiếp Tầng 1, sảnh A, THPT chuyên Lê Quý Đôn để mua vật phẩm, quyên góp quỹ và tham gia “Vòng quay may mắn”.',
        badge: 'Giai đoạn 02',
        isoDate: '2026-12-22',
        highlight: false
      }),
      new TimelineEvent({
        id: 'close-all',
        dateLabel: '25 / 12',
        title: 'Đóng đơn & Dừng bán Offline',
        description:
          'Khép lại hành trình gây quỹ đêm Giáng sinh 25/12. Toàn bộ yêu thương sẽ được tổng hợp và gửi trao đúng nơi cần sẻ chia.',
        badge: 'Giai đoạn 03',
        isoDate: '2026-12-25',
        highlight: false
      })
    ],

    payment: {
      recipientName: 'Phùng Vũ Thanh Thủy',
      facebookUrl: 'https://www.facebook.com/Thinzthyz2017',
      facebookLabel: 'facebook.com/Thinzthyz2017',
      cashLocation: 'Phòng 17 - 11 Văn, dãy D',
      bankName: 'BIDV',
      bankFullName: 'Ngân hàng TMCP Đầu tư và Phát triển Việt Nam',
      accountNumber: '8817902750',
      qrImageUrl: 'assets/images/qr-payment.png'
    },

    offlineActivities: [
      {
        index: '01',
        title: 'Mua vật phẩm gây quỹ của CLB',
        description:
          'Trực tiếp ngắm nhìn và chọn mua móc khóa mica, móc khóa charm, vòng tay handmade, nến thơm cùng các combo quà Noel ấm áp.'
      },
      {
        index: '02',
        title: 'Quyên góp quỹ từ thiện',
        description:
          'Mỗi đóng góp dù nhỏ bé đều là một ngọn nến thắp sáng niềm hy vọng, mang mùa đông ấm áp hơn đến với những hoàn cảnh khó khăn.'
      },
      {
        index: '03',
        title: 'Trò chơi “Vòng quay may mắn”',
        description:
          'Dành riêng cho các bạn tham gia quyên góp quỹ từ thiện tại gian hàng — quay ngay nhận quà xinh và lời chúc Giáng sinh ngọt ngào từ ThePlape.'
      }
    ],

    contact: {
      facebookUrl: 'https://www.facebook.com/theplapeeventclub',
      facebookLabel: 'ThePlape Event Club',
      instagramHandle: '@theplapeeventclub',
      instagramUrl: 'https://www.instagram.com/theplapeeventclub/',
      email: 'theplape@gmail.com',
      address: '02 Nguyễn Huệ, phường Quy Nhơn, tỉnh Gia Lai',
      phones: [
        {
          number: '0819475369',
          role: 'Chủ nhiệm',
          owner: 'Trần Phương Khánh Ngân'
        },
        {
          number: '0327686669',
          role: 'Đồng chủ nhiệm',
          owner: 'Trần Kim Tuyền'
        }
      ]
    },

    stickers: {
      frogSanta: 'assets/stickers/1.png',
      santaWave: 'assets/stickers/2.png',
      reindeerWater: 'assets/stickers/3.png',
      frogHome: 'assets/stickers/4.png',
      gingerbreadHappy: 'assets/stickers/5.png'
    },

    /**
     * Cấu hình nhạc nền Giáng sinh (bỏ file .mp3 vào thư mục assets/audio/)
     */
    music: {
      tracks: [
        {
          title: 'Nhạc Giáng Sinh ThePlape',
          url: 'assets/audio/noel-bg.mp3'
        }
      ],
      volume: 0.35, // Âm lượng dịu nhẹ (0.0 -> 1.0)
      autoPlayOnFirstTouch: true // Tự bật êm dịu khi khách chạm/bấm lần đầu
    },

    /**
     * Endpoint gửi đơn hàng về backend / Google Apps Script (để trống khi chạy tĩnh).
     * Sau này chỉ cần dán URL Web App của Google Sheets vào đây để tự động lưu đơn online.
     */
    orderWebhookUrl: 'https://script.google.com/macros/s/AKfycbxIYDMWfS7z6k_ALCcaJdb0RfJY82z-HKvsG64R-Qmlo10fDLuJVcq1tE3WR3QcZhcr/exec'
  };
})(window.ThePlape);

