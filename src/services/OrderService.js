/**
 * OrderService.js
 * Xử lý tạo đơn hàng, sinh mã đơn duy nhất, lưu lịch sử đơn vào localStorage
 * và gửi dữ liệu tương thích chuẩn với Google Apps Script (không bị chặn CORS).
 */
(function (ns) {
  const { BuyerInfo, Order } = ns.Models;
  const ORDER_HISTORY_KEY = 'theplape_fundraiser_orders_v1';
  const REQUEST_TIMEOUT_MS = 12000;

  class OrderService {
    /**
     * @param {ThePlape.Services.CartService} cartService
     * @param {ThePlape.Core.EventBus} eventBus
     * @param {string} [webhookUrl]
     */
    constructor(cartService, eventBus, webhookUrl = '') {
      this.cartService = cartService;
      this.eventBus = eventBus;
      this.webhookUrl = String(webhookUrl || '').trim();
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
     * Chuẩn hóa gói dữ liệu gửi lên Google Apps Script / Google Sheets
     * @param {ThePlape.Models.Order} order
     */
    _buildWebhookPayload(order) {
      const itemsSummary = order.items
        .map((i) => `${i.product.name} x${i.quantity} (${i.getFormattedSubtotal()})`)
        .join(' | ');

      return {
        ...order.toJSON(),
        submittedAtVN: new Date(order.createdAt).toLocaleString('vi-VN', {
          timeZone: 'Asia/Ho_Chi_Minh',
          hour12: false
        }),
        paymentMethodLabel: order.getPaymentMethodLabel(),
        totalAmountFormatted: order.getFormattedTotal(),
        itemsSummary
      };
    }

    /**
     * Gửi đơn hàng sang Google Apps Script bằng CORS simple request (text/plain)
     * để tránh lỗi preflight OPTIONS của trình duyệt, kèm fallback no-cors.
     * @param {ThePlape.Models.Order} order
     * @returns {Promise<'local_only'|'synced'|'sent_no_cors'|'failed'>}
     */
    async _sendToWebhook(order) {
      if (!this.webhookUrl) {
        return 'local_only';
      }

      const payloadString = JSON.stringify(this._buildWebhookPayload(order));
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller
        ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
        : null;

      try {
        // Dùng text/plain;charset=utf-8 để trình duyệt KHÔNG gửi OPTIONS preflight
        const response = await fetch(this.webhookUrl, {
          method: 'POST',
          mode: 'cors',
          redirect: 'follow',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: payloadString,
          signal: controller ? controller.signal : undefined
        });

        if (response.ok) {
          const text = await response.text();
          try {
            const parsed = JSON.parse(text);
            if (parsed && parsed.ok === false) {
              console.error('[OrderService] Google Apps Script báo lỗi:', parsed.error);
              return 'failed';
            }
          } catch (parseErr) {
            // Phản hồi không phải JSON chuẩn nhưng HTTP 200
          }
          return 'synced';
        }
        throw new Error(`HTTP ${response.status}`);
      } catch (primaryErr) {
        // Nếu bị chặn đọc phản hồi khi mở từ file:// hoặc trình duyệt chặn cross-origin redirect,
        // thử gửi lại ở chế độ no-cors (dữ liệu vẫn được Google Apps Script nhận đầy đủ).
        if (primaryErr && primaryErr.name === 'AbortError') {
          console.warn('[OrderService] Hết thời gian chờ Google Apps Script.');
          return 'failed';
        }

        try {
          await fetch(this.webhookUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
              'Content-Type': 'text/plain;charset=utf-8'
            },
            body: payloadString
          });
          return 'sent_no_cors';
        } catch (fallbackErr) {
          console.warn('[OrderService] Không thể đồng bộ webhook, đơn vẫn đã lưu cục bộ:', fallbackErr);
          return 'failed';
        }
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    /**
     * Xác thực và khởi tạo đơn hàng mới
     * @param {Object} rawBuyer
     * @param {'bank'|'cash'} paymentMethod
     * @returns {Promise<{ success: boolean, errors?: Object, order?: ThePlape.Models.Order, syncStatus?: string }>}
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

      const syncStatus = await this._sendToWebhook(order);

      this.cartService.clear();
      if (this.eventBus) {
        this.eventBus.emit('order:created', { order, syncStatus });
      }

      return {
        success: true,
        order,
        syncStatus,
        synced: syncStatus === 'synced' || syncStatus === 'sent_no_cors'
      };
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
