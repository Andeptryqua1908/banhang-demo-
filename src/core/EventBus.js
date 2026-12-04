/**
 * EventBus.js
 * Triển khai Observer Pattern (Publish/Subscribe) giúp các Service và Component
 * giao tiếp lỏng lẻo (loose coupling), dễ mở rộng thêm tính năng sau này.
 */
(function (ns) {
  class EventBus {
    constructor() {
      /** @type {Map<string, Set<Function>>} */
      this._listeners = new Map();
    }

    /**
     * Đăng ký lắng nghe sự kiện
     * @param {string} eventName
     * @param {Function} handler
     * @returns {Function} Hàm hủy đăng ký
     */
    on(eventName, handler) {
      if (!this._listeners.has(eventName)) {
        this._listeners.set(eventName, new Set());
      }
      this._listeners.get(eventName).add(handler);
      return () => this.off(eventName, handler);
    }

    /**
     * Hủy lắng nghe sự kiện
     * @param {string} eventName
     * @param {Function} handler
     */
    off(eventName, handler) {
      const set = this._listeners.get(eventName);
      if (set) {
        set.delete(handler);
      }
    }

    /**
     * Phát sự kiện kèm dữ liệu
     * @param {string} eventName
     * @param {*} payload
     */
    emit(eventName, payload) {
      const set = this._listeners.get(eventName);
      if (!set) return;
      set.forEach((handler) => {
        try {
          handler(payload);
        } catch (error) {
          console.error(`[EventBus] Lỗi khi xử lý sự kiện "${eventName}":`, error);
        }
      });
    }
  }

  ns.Core.EventBus = EventBus;
})(window.ThePlape);

