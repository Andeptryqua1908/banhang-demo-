/**
 * organizers.data.js
 * Danh sách Ban Tổ Chức Gian hàng gây quỹ ThePlape.
 *
 * HƯỚNG DẪN CẬP NHẬT & CĂN CHỈNH ẢNH CHÂN DUNG 3 THÀNH VIÊN BTC:
 * 1. Bỏ ảnh vào thư mục assets/organizers/ (VD: khanh-ngan.jpg, kim-tuyen.jpg, thanh-thuy.jpg)
 * 2. Điền đường dẫn vào `avatarUrl` và tinh chỉnh 5 thuộc tính căn ảnh:
 *    - avatarPosition : Trọng tâm lấy nét 'X% Y%' (X: 0% trái -> 50% giữa -> 100% phải; Y: 0% trên -> 50% giữa -> 100% dưới)
 *    - avatarScale    : Phóng to / thu nhỏ ảnh (1 = giữ nguyên, 1.15 = phóng to 15%, 1.3 = phóng to 30%)
 *    - avatarOffsetX  : Dịch ảnh ngang (VD: '-12px', '10px', '-5%' -> số âm kéo sang trái, số dương kéo sang phải)
 *    - avatarOffsetY  : Dịch ảnh dọc (VD: '-10px', '15px', '5%' -> số âm kéo lên trên, số dương kéo xuống dưới)
 *    - avatarFit      : 'cover' (phủ kín khung, khuyên dùng) hoặc 'contain' (hiện đủ ảnh không cắt)
 */
(function (ns) {
  const { OrganizerMember } = ns.Models;

  ns.Data.Organizers = [
    new OrganizerMember({
      id: 'btc-ngan',
      name: 'Trần Phương Khánh Ngân',
      role: 'Chủ nhiệm CLB · Trưởng Ban Tổ Chức',
      quote: '“Mỗi vật phẩm trao đi là một lời chúc an lành gửi tới mùa đông này.”',
      avatarUrl: 'assets/organizers/khanh-ngan.jpg',
      avatarFit: 'cover',
      avatarPosition: '50% 20%', // Chỉnh X% (trái->phải) và Y% (trên->dưới)
      avatarScale: 1,            // VD: 1.15 để zoom gần hơn
      avatarOffsetX: '0px',      // VD: '-10px' hoặc '10px'
      avatarOffsetY: '0px',      // VD: '-10px' hoặc '10px'
      phone: '0819475369',
      facebookUrl: 'https://www.facebook.com/prenn24',
      stickerAccent: 'assets/stickers/5.png'
    }),
    new OrganizerMember({
      id: 'btc-tuyen',
      name: 'Trần Kim Tuyền',
      role: 'Đồng chủ nhiệm CLB · Điều phối chương trình',
      quote: '“Khi yêu thương được nhân lên từ những điều nhỏ bé, mùa đông sẽ chẳng còn lạnh.”',
      avatarUrl: 'assets/organizers/kim-tuyen.jpg',
      avatarFit: 'cover',
      avatarPosition: '50% 20%', // VD người đứng lệch phải -> tăng X lên '70% 20%'
      avatarScale: 1,
      avatarOffsetX: '0px',
      avatarOffsetY: '0px',
      phone: '0327686669',
      facebookUrl: 'https://www.facebook.com/tuyen4869',
      stickerAccent: 'assets/stickers/2.png'
    }),
    new OrganizerMember({
      id: 'btc-thuy',
      name: 'Phùng Vũ Thanh Thủy',
      role: 'Ban Tổ Chức · Phụ trách Tài chính & Nhận quỹ',
      quote: '“Minh bạch, tận tâm và trân quý từng đóng góp từ các bạn học sinh Lê Quý Đôn.”',
      avatarUrl: 'assets/organizers/thanh-thuy.jpg',
      avatarFit: 'cover',
      avatarPosition: '40% 40%', // VD người đứng lệch trái -> giảm X xuống '30% 20%'
      avatarScale: 1,
      avatarOffsetX: '0px',
      avatarOffsetY: '0px',
      phone: '0775665552',
      facebookUrl: 'https://www.facebook.com/Thinzthyz2017',
      stickerAccent: 'assets/stickers/4.png'
    }),
    new OrganizerMember({
      id: 'btc-bao',
      name: 'Nguyễn Đại Bảo',
      role: 'Ban Tổ Chức · ThePlape Event Club',
      quote: '“Chung tay từ những điều giản dị để mang đến một mùa đông thật ấm áp.”',
      avatarUrl: 'assets/organizers/dai-bao.png',
      avatarFit: 'cover',
      avatarPosition: '45% 25%',
      avatarScale: 1,
      avatarOffsetX: '0px',
      avatarOffsetY: '0px',
      phone: '0983213491',
      facebookUrl: 'https://www.facebook.com/share/19YsavrBoX/?mibextid=wwXIfr',
      stickerAccent: 'assets/stickers/1.png'
    }),
    new OrganizerMember({
      id: 'btc-my',
      name: 'Nguyễn Khởi My',
      role: 'Ban Tổ Chức · ThePlape Event Club',
      quote: '“Mỗi món quà được gửi trao là thêm một niềm vui nhỏ lan tỏa đến cộng đồng.”',
      avatarUrl: 'assets/organizers/khoi-my.png',
      avatarFit: 'cover',
      avatarPosition: '42% 48%',
      avatarScale: 1,
      avatarOffsetX: '0px',
      avatarOffsetY: '0px',
      phone: '0974357489',
      facebookUrl: 'https://www.facebook.com/share/1DzzPixnjW/?mibextid=wwXIfr',
      stickerAccent: 'assets/stickers/3.png'
    }),
    new OrganizerMember({
      id: 'btc-minh',
      name: 'Bùi Ngô Thảo Minh',
      role: 'Ban Tổ Chức · ThePlape Event Club',
      quote: '“Cùng ThePlape giữ lửa yêu thương và sẻ chia trọn vẹn trong mùa Giáng sinh này.”',
      avatarUrl: 'assets/organizers/thao-minh.png',
      avatarFit: 'cover',
      avatarPosition: '50% 22%',
      avatarScale: 1,
      avatarOffsetX: '0px',
      avatarOffsetY: '0px',
      phone: '0796693568',
      facebookUrl: 'https://www.facebook.com/to.minh.743561?locale=vi_VN',
      stickerAccent: 'assets/stickers/1.png'
    })
  ];
})(window.ThePlape);

