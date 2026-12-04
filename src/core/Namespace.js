/**
 * Namespace.js
 * Khởi tạo không gian tên toàn cục cho dự án ThePlape - Gian hàng gây quỹ.
 * Giúp tổ chức mã nguồn theo hướng đối tượng, tránh xung đột biến toàn cục
 * và tương thích cả khi mở trực tiếp file index.html (file://) lẫn khi deploy (http/https).
 */
window.ThePlape = window.ThePlape || {
  Core: {},
  Models: {},
  Data: {},
  Services: {},
  Effects: {},
  Components: {},
  Utils: {
    /**
     * Định dạng tiền tệ Việt Nam (VD: 15000 -> "15.000đ")
     * @param {number} amount
     * @returns {string}
     */
    formatCurrency(amount) {
      return `${Number(amount || 0).toLocaleString('vi-VN')}đ`;
    },

    /**
     * Chống XSS khi render chuỗi do người dùng nhập
     * @param {string} str
     * @returns {string}
     */
    escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    },

    /**
     * Tạo chuỗi không dấu dùng cho nội dung chuyển khoản ngân hàng
     * @param {string} str
     * @returns {string}
     */
    toAsciiSlug(str) {
      return String(str ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^a-zA-Z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .toUpperCase();
    },

    /**
     * Sao chép chuỗi vào clipboard (có fallback cho môi trường không có HTTPS)
     * @param {string} text
     * @returns {Promise<boolean>}
     */
    async copyToClipboard(text) {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(text);
          return true;
        }
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(textarea);
        return ok;
      } catch (err) {
        return false;
      }
    }
  }
};

