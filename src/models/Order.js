/**
 * Order.js
 * Chứa các lớp BuyerInfo (thông tin người mua) và Order (đơn đặt hàng)
 * kèm cơ chế kiểm tra dữ liệu (validation) và tạo nội dung chuyển khoản chuẩn hóa.
 */
(function (ns) {
  class BuyerInfo {
    constructor({ fullName = '', className = '', facebookUrl = '', email = '', note = '' } = {}) {
      this.fullName = String(fullName).trim();
      this.className = String(className).trim();
      this.facebookUrl = String(facebookUrl).trim();
      this.email = String(email).trim();
      this.note = String(note).trim();
    }

    /**
     * Kiểm tra tính hợp lệ của thông tin người mua
     * @returns {{ valid: boolean, errors: Record<string, string> }}
     */
    validate() {
      const errors = {};

      if (this.fullName.length < 2) {
        errors.fullName = 'Vui lòng nhập họ và tên đầy đủ của bạn.';
      }

      if (this.className.length < 2) {
        errors.className = 'Vui lòng cho CLB biết lớp/trường của bạn (VD: A2K27 - THPT chuyên Lê Quý Đôn).';
      }

      if (!this.facebookUrl) {
        errors.facebookUrl = 'Vui lòng nhập link Facebook để BTC tiện liên hệ giao hàng.';
      } else {
        const lower = this.facebookUrl.toLowerCase();
        const looksLikeLinkOrHandle =
          lower.includes('facebook.com') ||
          lower.includes('fb.com') ||
          lower.includes('m.me/') ||
          lower.startsWith('http://') ||
          lower.startsWith('https://');
        if (!looksLikeLinkOrHandle) {
          errors.facebookUrl = 'Link Facebook nên bắt đầu bằng https://facebook.com/... hoặc fb.com/...';
        }
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (!emailRegex.test(this.email)) {
        errors.email = 'Vui lòng nhập địa chỉ email hợp lệ.';
      }

      return {
        valid: Object.keys(errors).length === 0,
        errors
      };
    }
  }

  class Order {
    /**
     * @param {Object} params
     * @param {string} params.orderCode
     * @param {BuyerInfo} params.buyer
     * @param {ThePlape.Models.CartItem[]} params.items
     * @param {'bank'|'cash'} params.paymentMethod
     * @param {string} [params.createdAt]
     */
    constructor({ orderCode, buyer, items = [], paymentMethod = 'bank', createdAt = null }) {
      this.orderCode = orderCode;
      this.buyer = buyer instanceof BuyerInfo ? buyer : new BuyerInfo(buyer);
      this.items = items;
      this.paymentMethod = paymentMethod;
      this.createdAt = createdAt || new Date().toISOString();
    }

    getTotalQuantity() {
      return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    getTotalAmount() {
      return this.items.reduce((sum, item) => sum + item.getSubtotal(), 0);
    }

    getFormattedTotal() {
      return ns.Utils.formatCurrency(this.getTotalAmount());
    }

    getPaymentMethodLabel() {
      return this.paymentMethod === 'cash'
        ? 'Tiền mặt (Phòng 17 - 11 Văn, dãy D)'
        : 'Chuyển khoản BIDV (Phùng Vũ Thanh Thủy)';
    }

    /**
     * Tạo nội dung chuyển khoản ngắn gọn, rõ ràng cho thủ quỹ dễ đối soát
     */
    getTransferContent() {
      const shortName = ns.Utils.toAsciiSlug(this.buyer.fullName).slice(0, 22);
      const shortClass = ns.Utils.toAsciiSlug(this.buyer.className).split(' ')[0] || 'Lê Quý Đôn';
      return `THEPLAPE ${this.orderCode} ${shortName} ${shortClass}`.trim();
    }

    /**
     * Xuất bản tóm tắt dạng văn bản để người mua copy gửi tin nhắn cho BTC nếu cần
     */
    toPlainTextSummary() {
      const itemLines = this.items
        .map((i) => `- ${i.product.name} x${i.quantity}: ${i.getFormattedSubtotal()}`)
        .join('\n');

      return [
        `=== ĐƠN HÀNG GIAN HÀNG GÂY QUỸ - THEPLAPE ===`,
        `Mã đơn: ${this.orderCode}`,
        `Họ và tên: ${this.buyer.fullName}`,
        `Lớp: ${this.buyer.className}`,
        `Facebook: ${this.buyer.facebookUrl}`,
        `Email: ${this.buyer.email}`,
        `Phương thức: ${this.getPaymentMethodLabel()}`,
        `--- Vật phẩm ---`,
        itemLines,
        `Tổng cộng: ${this.getFormattedTotal()}`,
        this.paymentMethod === 'bank' ? `Nội dung CK: ${this.getTransferContent()}` : '',
        this.buyer.note ? `Lời nhắn: ${this.buyer.note}` : ''
      ]
        .filter(Boolean)
        .join('\n');
    }

    toJSON() {
      return {
        orderCode: this.orderCode,
        createdAt: this.createdAt,
        paymentMethod: this.paymentMethod,
        transferContent: this.getTransferContent(),
        totalQuantity: this.getTotalQuantity(),
        totalAmount: this.getTotalAmount(),
        buyer: { ...this.buyer },
        items: this.items.map((item) => item.toJSON())
      };
    }
  }

  ns.Models.BuyerInfo = BuyerInfo;
  ns.Models.Order = Order;
})(window.ThePlape);

