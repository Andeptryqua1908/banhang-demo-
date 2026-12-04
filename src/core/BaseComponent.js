/**
 * BaseComponent.js
 * Lớp trừu tượng cơ sở cho toàn bộ các UI Component trên trang.
 * Chuẩn hóa vòng đời: mount() -> render() -> bindEvents() -> destroy().
 */
(function (ns) {
  class BaseComponent {
    /**
     * @param {string|HTMLElement} selector - CSS selector hoặc phần tử DOM đích
     * @param {Object} dependencies - Các service và eventBus được tiêm vào (Dependency Injection)
     */
    constructor(selector, dependencies = {}) {
      if (new.target === BaseComponent) {
        throw new Error('BaseComponent là lớp trừu tượng, không thể khởi tạo trực tiếp.');
      }
      this.selector = selector;
      this.container = typeof selector === 'string' ? document.querySelector(selector) : selector;
      this.deps = dependencies;
      this.eventBus = dependencies.eventBus || null;
      this._unsubscribers = [];
    }

    /**
     * Đăng ký lắng nghe EventBus có tự động dọn dẹp khi destroy()
     * @param {string} eventName
     * @param {Function} handler
     */
    subscribe(eventName, handler) {
      if (!this.eventBus) return;
      const unsub = this.eventBus.on(eventName, handler);
      this._unsubscribers.push(unsub);
    }

    /**
     * Gắn component vào DOM
     */
    mount() {
      if (!this.container) {
        console.warn(`[${this.constructor.name}] Không tìm thấy phần tử đích:`, this.selector);
        return this;
      }
      this.render();
      this.bindEvents();
      this.onMounted();
      return this;
    }

    /**
     * Phương thức render cần được lớp con ghi đè (Override)
     */
    render() {
      throw new Error(`${this.constructor.name} cần triển khai phương thức render().`);
    }

    /**
     * Gắn các sự kiện DOM (tùy chọn ghi đè ở lớp con)
     */
    bindEvents() {}

    /**
     * Hook chạy sau khi render & bindEvents hoàn tất
     */
    onMounted() {}

    /**
     * Dọn dẹp tài nguyên và hủy lắng nghe sự kiện
     */
    destroy() {
      this._unsubscribers.forEach((unsub) => unsub());
      this._unsubscribers = [];
    }
  }

  ns.Core.BaseComponent = BaseComponent;
})(window.ThePlape);

