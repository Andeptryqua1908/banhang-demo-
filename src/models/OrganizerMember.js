/**
 * OrganizerMember.js
 * Lớp đại diện cho thành viên Ban Tổ Chức, hỗ trợ sẵn ảnh chân dung hoặc monogram dự phòng.
 */
(function (ns) {
  class OrganizerMember {
    constructor({
      id,
      name,
      role,
      quote = '',
      avatarUrl = '',
      phone = '',
      facebookUrl = '',
      stickerAccent = ''
    }) {
      this.id = id;
      this.name = name;
      this.role = role;
      this.quote = quote;
      this.avatarUrl = avatarUrl;
      this.phone = phone;
      this.facebookUrl = facebookUrl;
      this.stickerAccent = stickerAccent;
    }

    /**
     * Lấy 2 chữ cái viết tắt của tên (VD: "Trần Phương Khánh Ngân" -> "KN")
     */
    getInitials() {
      const parts = this.name.trim().split(/\s+/);
      if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
  }

  ns.Models.OrganizerMember = OrganizerMember;
})(window.ThePlape);

