/**
 * CartService.js
 * Quản lý trạng thái giỏ hàng, lưu trữ bền vững trên localStorage,
 * và phát sự kiện 'cart:updated' qua EventBus để đồng bộ toàn bộ giao diện.
 */
(function (ns) {
  const { CartItem } = ns.Models;
  const STORAGE_KEY = 'theplape_fundraiser_cart_v1';

  class CartService {
    /**
     * @param {ThePlape.Services.CatalogService} catalogService
     * @param {ThePlape.Core.EventBus} eventBus
     */
    constructor(catalogService, eventBus) {
      this.catalogService = catalogService;
      this.eventBus = eventBus;
      /** @type {Map<string, ThePlape.Models.CartItem>} */
      this._items = new Map();
      this._restoreFromStorage();
    }

    _restoreFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return;

        parsed.forEach((entry) => {
          const product = this.catalogService.getById(entry.productId);
          if (product && Number(entry.quantity) > 0) {
            this._items.set(product.id, new CartItem(product, entry.quantity));
          }
        });
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn localStorage
      }
    }

    _persist() {
      try {
        const payload = this.getItems().map((item) => ({
          productId: item.product.id,
          quantity: item.quantity
        }));
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch (e) {
        // Bỏ qua lỗi quota hoặc private mode
      }
    }

    _notify() {
      this._persist();
      if (this.eventBus) {
        this.eventBus.emit('cart:updated', this.getSnapshot());
      }
    }

    addItem(productId, quantity = 1) {
      const product = this.catalogService.getById(productId);
      if (!product) return false;

      if (this._items.has(productId)) {
        this._items.get(productId).increment(quantity);
      } else {
        this._items.set(productId, new CartItem(product, quantity));
      }
      this._notify();
      return true;
    }

    updateQuantity(productId, quantity) {
      const qty = Math.floor(Number(quantity) || 0);
      if (qty <= 0) {
        return this.removeItem(productId);
      }
      if (this._items.has(productId)) {
        this._items.get(productId).setQuantity(qty);
      } else {
        const product = this.catalogService.getById(productId);
        if (!product) return false;
        this._items.set(productId, new CartItem(product, qty));
      }
      this._notify();
      return true;
    }

    decrementItem(productId) {
      if (!this._items.has(productId)) return false;
      const item = this._items.get(productId);
      item.decrement(1);
      if (item.quantity <= 0) {
        this._items.delete(productId);
      }
      this._notify();
      return true;
    }

    removeItem(productId) {
      if (!this._items.has(productId)) return false;
      this._items.delete(productId);
      this._notify();
      return true;
    }

    clear() {
      this._items.clear();
      this._notify();
    }

    getItemQuantity(productId) {
      return this._items.has(productId) ? this._items.get(productId).quantity : 0;
    }

    getItems() {
      return Array.from(this._items.values());
    }

    getTotalQuantity() {
      return this.getItems().reduce((sum, item) => sum + item.quantity, 0);
    }

    getTotalAmount() {
      return this.getItems().reduce((sum, item) => sum + item.getSubtotal(), 0);
    }

    isEmpty() {
      return this._items.size === 0;
    }

    getSnapshot() {
      return {
        items: this.getItems(),
        totalQuantity: this.getTotalQuantity(),
        totalAmount: this.getTotalAmount(),
        isEmpty: this.isEmpty()
      };
    }
  }

  ns.Services.CartService = CartService;
})(window.ThePlape);

