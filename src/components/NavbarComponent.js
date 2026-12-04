/**
 * NavbarComponent.js
 * Điều khiển thanh điều hướng cố định (sticky navbar), nút bật/tắt tuyết rơi,
 * badge số lượng giỏ hàng theo thời gian thực và menu di động.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class NavbarComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.cartService = deps.cartService;
      this.snowfallEffect = deps.snowfallEffect;
      this.menuOpen = false;
    }

    render() {
      this._updateCartBadge(this.cartService.getTotalQuantity());
      this._updateSnowButton(this.snowfallEffect ? this.snowfallEffect.isRunning : false);
    }

    bindEvents() {
      const snowBtn = this.container.querySelector('[data-action="toggle-snow"]');
      const cartBtn = this.container.querySelector('[data-action="open-cart"]');
      const menuBtn = this.container.querySelector('[data-action="toggle-menu"]');
      const navLinks = this.container.querySelectorAll('.site-nav__link');

      if (snowBtn && this.snowfallEffect) {
        snowBtn.addEventListener('click', () => {
          const running = this.snowfallEffect.toggle();
          this._updateSnowButton(running);
          this.eventBus.emit('toast:show', {
            message: running ? 'Đã bật hiệu ứng tuyết rơi Giáng sinh' : 'Đã tạm tắt hiệu ứng tuyết rơi',
            type: 'info',
            duration: 2200
          });
        });
      }

      if (cartBtn) {
        cartBtn.addEventListener('click', () => {
          this.eventBus.emit('cart:toggle-drawer', true);
        });
      }

      if (menuBtn) {
        menuBtn.addEventListener('click', () => {
          this.menuOpen = !this.menuOpen;
          this.container.classList.toggle('is-menu-open', this.menuOpen);
          menuBtn.setAttribute('aria-expanded', String(this.menuOpen));
        });
      }

      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          this.menuOpen = false;
          this.container.classList.remove('is-menu-open');
          if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
        });
      });

      window.addEventListener(
        'scroll',
        () => {
          this.container.classList.toggle('is-scrolled', window.scrollY > 24);
        },
        { passive: true }
      );

      this.subscribe('cart:updated', (snapshot) => {
        this._updateCartBadge(snapshot.totalQuantity);
      });
    }

    _updateCartBadge(count) {
      const badges = document.querySelectorAll('[data-cart-badge]');
      badges.forEach((badge) => {
        badge.textContent = count;
        badge.classList.toggle('is-nonzero', count > 0);
      });
    }

    _updateSnowButton(isRunning) {
      const snowBtn = this.container.querySelector('[data-action="toggle-snow"]');
      if (!snowBtn) return;
      snowBtn.classList.toggle('is-active', isRunning);
      snowBtn.setAttribute('aria-pressed', String(isRunning));
      snowBtn.title = isRunning ? 'Tắt tuyết rơi' : 'Bật tuyết rơi';
    }
  }

  ns.Components.NavbarComponent = NavbarComponent;
})(window.ThePlape);

