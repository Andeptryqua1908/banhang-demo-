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
      avatarFit = 'cover',
      avatarPosition = '50% 20%',
      avatarScale = 1,
      avatarOffsetX = '0px',
      avatarOffsetY = '0px',
      phone = '',
      facebookUrl = '',
      stickerAccent = ''
    }) {
      this.id = id;
      this.name = name;
      this.role = role;
      this.quote = quote;
      this.avatarUrl = avatarUrl;
      this.avatarFit = avatarFit;
      this.avatarPosition = avatarPosition;
      this.avatarScale = Number(avatarScale) || 1;
      this.avatarOffsetX = avatarOffsetX;
      this.avatarOffsetY = avatarOffsetY;
      this.phone = phone;
      this.facebookUrl = facebookUrl;
      this.stickerAccent = stickerAccent;
    }

    /**
     * Trả về chuỗi CSS inline căn chỉnh khung ảnh chân dung (vị trí trọng tâm, thu phóng, dịch chuyển)
     */
    getAvatarStyle() {
      const fit = this.avatarFit || 'cover';
      const position = this.avatarPosition || '50% 20%';
      const scale = Number(this.avatarScale) || 1;
      const offsetX = this.avatarOffsetX || '0px';
      const offsetY = this.avatarOffsetY || '0px';

      return [
        `object-fit: ${fit}`,
        `object-position: ${position}`,
        `transform-origin: ${position}`,
        `transform: translate(${offsetX}, ${offsetY}) scale(${scale})`
      ].join('; ');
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

