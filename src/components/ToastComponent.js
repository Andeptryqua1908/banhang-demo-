/**
 * ToastComponent.js
 * Hiển thị thông báo nổi tinh tế ở góc dưới màn hình thông qua EventBus ('toast:show').
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class ToastComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this._timer = null;
    }

    render() {
      this.container.innerHTML = '';
      this.container.setAttribute('role', 'status');
      this.container.setAttribute('aria-live', 'polite');
    }

    bindEvents() {
      this.subscribe('toast:show', ({ message, type = 'info', duration = 3000 }) => {
        this.show(message, type, duration);
      });
    }

    show(message, type = 'info', duration = 3000) {
      if (!this.container) return;
      const safeMsg = ns.Utils.escapeHtml(message);
      const iconMap = {
        success: '✦',
        info: '❄',
        warning: '★'
      };
      const icon = iconMap[type] || '✦';

      this.container.innerHTML = `
        <div class="toast-pill toast-pill--${type}">
          <span class="toast-pill__icon" aria-hidden="true">${icon}</span>
          <span class="toast-pill__text">${safeMsg}</span>
        </div>
      `;
      this.container.classList.add('is-visible');

      if (this._timer) clearTimeout(this._timer);
      this._timer = setTimeout(() => {
        this.container.classList.remove('is-visible');
      }, duration);
    }
  }

  ns.Components.ToastComponent = ToastComponent;
})(window.ThePlape);

