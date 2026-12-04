/**
 * OrderService.js
 * Xử lý tạo đơn hàng, sinh mã đơn duy nhất, lưu lịch sử đơn vào localStorage
 * và cung cấp điểm mở rộng (hook) để gửi đơn lên Google Sheets / Backend API sau này.
 */
(function (ns) {
  const { BuyerInfo, Order } = ns.Models;
  const ORDER_HISTORY_KEY = 'theplape_fundraiser_orders_v1';

  class OrderService {
    /**
     * @param {ThePlape.Services.CartService} cartService
     * @param {ThePlape.Core.EventBus} eventBus
     * @param {string} [webhookUrl]
     */
    constructor(cartService, eventBus, webhookUrl = '') {
      this.cartService = cartService;
      this.eventBus = eventBus;
      this.webhookUrl = webhookUrl;
    }

    /**
     * Sinh mã đơn hàng ngắn gọn dễ đối soát (VD: TP12-4829)
     */
    generateOrderCode() {
      const now = new Date();
      const day = String(now.getDate()).padStart(2, '0');
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      return `TP${day}-${randomNum}`;
    }

    /**
     * Xác thực và khởi tạo đơn hàng mới
     * @param {Object} rawBuyer
     * @param {'bank'|'cash'} paymentMethod
     * @returns {Promise<{ success: boolean, errors?: Object, order?: ThePlape.Models.Order }>}
     */
    async submitOrder(rawBuyer, paymentMethod = 'bank') {
      const buyer = new BuyerInfo(rawBuyer);
      const validation = buyer.validate();

      if (!validation.valid) {
        return { success: false, errors: validation.errors };
      }

      if (this.cartService.isEmpty()) {
        return {
          success: false,
          errors: {
            cart: 'Bạn chưa chọn vật phẩm hoặc combo nào. Hãy chọn ít nhất 01 món quà gây quỹ nhé!'
          }
        };
      }

      const order = new Order({
        orderCode: this.generateOrderCode(),
        buyer,
        items: this.cartService.getItems(),
        paymentMethod
      });

      this._saveOrderLocally(order);

      // Điểm tích hợp mở rộng: gửi đơn sang Google Apps Script / Backend khi có cấu hình
      if (this.webhookUrl) {
        try {
          await fetch(this.webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(order.toJSON())
          });
        } catch (err) {
          console.warn('[OrderService] Không thể đồng bộ webhook, đơn vẫn đã lưu cục bộ:', err);
        }
      }

      this.cartService.clear();
      if (this.eventBus) {
        this.eventBus.emit('order:created', order);
      }

      return { success: true, order };
    }

    _saveOrderLocally(order) {
      try {
        const list = this.getOrderHistory();
        list.unshift(order.toJSON());
        localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(list.slice(0, 20)));
      } catch (e) {
        // Bỏ qua nếu trình duyệt hạn chế storage
      }
    }

    getOrderHistory() {
      try {
        const raw = localStorage.getItem(ORDER_HISTORY_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch (e) {
        return [];
      }
    }
  }

  ns.Services.OrderService = OrderService;
})(window.ThePlape);

