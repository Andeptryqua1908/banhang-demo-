/**
 * CartDrawerComponent.js
 * Ngăn kéo giỏ hàng trượt bên phải, cho phép xem nhanh, chỉnh số lượng
 * và chuyển thẳng xuống biểu mẫu đặt hàng.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class CartDrawerComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.cartService = deps.cartService;
      this.siteConfig = deps.siteConfig;
      this.isOpen = false;
    }

    render() {
      const snapshot = this.cartService.getSnapshot();

      const bodyHtml = snapshot.isEmpty
        ? `
          <div class="cart-drawer__empty">
            <img src="${this.siteConfig.stickers.frogSanta}" alt="Ếch xanh ThePlape" class="cart-drawer__sticker" />
            <h4>Giỏ yêu thương đang trống</h4>
            <p>Hãy chọn một vài vật phẩm xinh xắn hoặc combo ưu đãi để cùng ThePlape sưởi ấm mùa đông nhé!</p>
            <a href="#catalog-section" class="btn btn--primary" data-action="close-and-scroll">Khám phá vật phẩm</a>
          </div>
        `
        : `
          <ul class="cart-list">
            ${snapshot.items
              .map(
                (item) => `
                <li class="cart-list__item">
                  <div class="cart-list__info">
                    <h4 class="cart-list__name">${ns.Utils.escapeHtml(item.product.name)}</h4>
                    <span class="cart-list__unit">${item.product.getFormattedPrice()} / món</span>
                  </div>
                  <div class="cart-list__controls">
                    <div class="qty-stepper qty-stepper--compact">
                      <button type="button" class="qty-stepper__btn" data-action="dec" data-id="${item.product.id}" aria-label="Giảm">−</button>
                      <span class="qty-stepper__value">${item.quantity}</span>
                      <button type="button" class="qty-stepper__btn" data-action="inc" data-id="${item.product.id}" aria-label="Tăng">+</button>
                    </div>
                    <strong class="cart-list__subtotal">${item.getFormattedSubtotal()}</strong>
                    <button type="button" class="cart-list__remove" data-action="remove" data-id="${item.product.id}" title="Xóa khỏi giỏ">✕</button>
                  </div>
                </li>
              `
              )
              .join('')}
          </ul>
        `;

      const footerHtml = snapshot.isEmpty
        ? ''
        : `
          <div class="cart-drawer__footer">
            <div class="cart-drawer__summary">
              <span>Tổng cộng (${snapshot.totalQuantity} món)</span>
              <strong>${ns.Utils.formatCurrency(snapshot.totalAmount)}</strong>
            </div>
            <a href="#order-section" class="btn btn--primary btn--full" data-action="go-checkout">
              Tiến hành Đặt hàng
            </a>
            <button type="button" class="btn btn--ghost btn--full btn--sm" data-action="clear-cart">
              Xóa toàn bộ giỏ hàng
            </button>
          </div>
        `;

      this.container.innerHTML = `
        <div class="drawer-backdrop" data-action="close-drawer"></div>
        <aside class="cart-drawer__panel" role="dialog" aria-modal="true" aria-label="Giỏ hàng gây quỹ">
          <div class="cart-drawer__header">
            <div>
              <span class="eyebrow">ThePlape Fundraiser</span>
              <h3>Giỏ hàng gây quỹ</h3>
            </div>
            <button type="button" class="icon-close" data-action="close-drawer" aria-label="Đóng giỏ hàng">✕</button>
          </div>
          <div class="cart-drawer__body">
            ${bodyHtml}
          </div>
          ${footerHtml}
        </aside>
      `;

      this.container.classList.toggle('is-open', this.isOpen);
    }

    setOpen(state) {
      this.isOpen = Boolean(state);
      this.container.classList.toggle('is-open', this.isOpen);
      document.body.classList.toggle('no-scroll', this.isOpen);
    }

    bindEvents() {
      this.container.addEventListener('click', (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.dataset.action;
        const id = target.dataset.id;

        if (action === 'close-drawer' || action === 'close-and-scroll' || action === 'go-checkout') {
          this.setOpen(false);
        } else if (action === 'inc' && id) {
          this.cartService.addItem(id, 1);
        } else if (action === 'dec' && id) {
          this.cartService.decrementItem(id);
        } else if (action === 'remove' && id) {
          this.cartService.removeItem(id);
        } else if (action === 'clear-cart') {
          this.cartService.clear();
          this.eventBus.emit('toast:show', {
            message: 'Đã làm mới giỏ hàng',
            type: 'info'
          });
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this.setOpen(false);
        }
      });

      this.subscribe('cart:updated', () => this.render());
      this.subscribe('cart:toggle-drawer', (forceState) => {
        this.setOpen(typeof forceState === 'boolean' ? forceState : !this.isOpen);
      });
    }
  }

  ns.Components.CartDrawerComponent = CartDrawerComponent;
})(window.ThePlape);

