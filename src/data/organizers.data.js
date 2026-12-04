/**
 * organizers.data.js
 * Danh sách Ban Tổ Chức Gian hàng gây quỹ ThePlape.
 *
 * HƯỚNG DẪN CẬP NHẬT ẢNH CHÂN DUNG 3 THÀNH VIÊN BTC:
 * 1. Bỏ ảnh vào thư mục assets/organizers/ (VD: khanh-ngan.jpg, kim-tuyen.jpg, thanh-thuy.jpg)
 * 2. Điền đường dẫn ảnh vào thuộc tính `avatarUrl` của từng người bên dưới.
 */
(function (ns) {
  const { OrganizerMember } = ns.Models;

  ns.Data.Organizers = [
    new OrganizerMember({
      id: 'btc-ngan',
      name: 'Trần Phương Khánh Ngân',
      role: 'Chủ nhiệm CLB · Trưởng Ban Tổ Chức',
      quote: '“Mỗi vật phẩm trao đi là một lời chúc an lành gửi tới mùa đông này.”',
      avatarUrl: '', // VD: 'assets/organizers/khanh-ngan.jpg'
      phone: '0819475369',
      facebookUrl: 'https://www.facebook.com/theplapeeventclub',
      stickerAccent: 'assets/stickers/5.png'
    }),
    new OrganizerMember({
      id: 'btc-tuyen',
      name: 'Trần Kim Tuyền',
      role: 'Đồng chủ nhiệm CLB · Điều phối chương trình',
      quote: '“Khi yêu thương được nhân lên từ những điều nhỏ bé, mùa đông sẽ chẳng còn lạnh.”',
      avatarUrl: '', // VD: 'assets/organizers/kim-tuyen.jpg'
      phone: '0327686669',
      facebookUrl: 'https://www.facebook.com/theplapeeventclub',
      stickerAccent: 'assets/stickers/3.png'
    }),
    new OrganizerMember({
      id: 'btc-thuy',
      name: 'Phùng Vũ Thanh Thủy',
      role: 'Ban Tổ Chức · Phụ trách Tài chính & Nhận quỹ',
      quote: '“Minh bạch, tận tâm và trân quý từng đóng góp từ các bạn học sinh LQD.”',
      avatarUrl: '', // VD: 'assets/organizers/thanh-thuy.jpg'
      phone: '',
      facebookUrl: 'https://www.facebook.com/Thinzthyz2017',
      stickerAccent: 'assets/stickers/4.png'
    })
  ];
})(window.ThePlape);

