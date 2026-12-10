/**
 * WelcomeModalComponent.js
 * Khung thiệp chào mừng Giáng sinh xuất hiện khi mới mở trang.
 * Giúp người dùng mở khóa âm thanh hợp lệ 100% trên mọi trình duyệt (Chrome, Safari, iOS, Zalo)
 * hoặc chọn vào trang không bật nhạc nếu đang ở nơi cần yên tĩnh.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class WelcomeModalComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.siteConfig = deps.siteConfig;
      this.musicEffect = deps.musicEffect;
      this.isOpen = true;
    }

    render() {
      const frogSticker =
        (this.siteConfig.stickers && this.siteConfig.stickers.frogSanta) || 'assets/stickers/1.png';
      const logoUrl = this.siteConfig.logoUrl || 'assets/images/logo-clb.png';

      this.container.innerHTML = `
        <div class="welcome-modal__backdrop" data-welcome-action="silent"></div>
        <div class="welcome-card" role="dialog" aria-modal="true" aria-labelledby="welcome-card-title">
          <div class="welcome-card__ornament" aria-hidden="true">❄ ✦ ❄</div>

          <img src="${ns.Utils.escapeHtml(logoUrl)}" alt="Logo ThePlape" class="welcome-card__logo" />

          <img src="${ns.Utils.escapeHtml(frogSticker)}" alt="Ếch Noel ThePlape" class="welcome-card__mascot" />

          <span class="eyebrow">Thiệp Mời Mùa Đông · ThePlape</span>
          <h2 id="welcome-card-title" class="welcome-card__title">Chào mừng đến với Gian Hàng Gây Quỹ</h2>

          <p class="welcome-card__desc">
            Ghé vào gian hàng nhỏ ngập tràn tuyết rơi và giai điệu Giáng sinh ấm áp để cùng
            <strong>ThePlape</strong> lan tỏa yêu thương trong mùa đông này nhé!
          </p>

          <div class="welcome-card__actions">
            <button type="button" class="btn btn--executive btn--full" data-welcome-action="enter-music">
              <span>♪ Mở Gian Hàng &amp; Bật Nhạc Noel ✦</span>
            </button>
            <button type="button" class="welcome-card__silent-btn" data-welcome-action="silent">
              Vào trang không bật nhạc
            </button>
          </div>
        </div>
      `;

      this.container.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    async _close(withMusic = false) {
      if (!this.isOpen) return;
      this.isOpen = false;

      if (this.musicEffect) {
        if (withMusic) {
          const res = await this.musicEffect.play({ silentFail: false });
          if (!res.ok) {
            this.eventBus.emit('toast:show', {
              message: 'Chưa thấy file nhạc (assets/audio/noel-bg.mp3). Hãy thêm file .mp3 vào thư mục assets/audio/ nhé!',
              type: 'warning',
              duration: 3600
            });
          } else {
            const track = this.musicEffect.getCurrentTrack();
            this.eventBus.emit('toast:show', {
              message: `♪ Đang phát nhạc: ${track ? track.title : 'Giáng sinh ThePlape'}`,
              type: 'info',
              duration: 2600
            });
          }
        } else {
          this.musicEffect.pause();
        }
      }

      this.container.classList.add('is-closing');
      this.container.classList.remove('is-open');
      document.body.classList.remove('no-scroll');

      setTimeout(() => {
        if (this.container) {
          this.container.classList.remove('is-closing');
          this.container.innerHTML = '';
        }
      }, 450);
    }

    bindEvents() {
      this.container.addEventListener('click', (e) => {
        const trigger = e.target.closest('[data-welcome-action]');
        if (!trigger) return;
        const action = trigger.dataset.welcomeAction;
        if (action === 'enter-music') {
          this._close(true);
        } else if (action === 'silent') {
          this._close(false);
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.isOpen) {
          this._close(false);
        }
      });
    }
  }

  ns.Components.WelcomeModalComponent = WelcomeModalComponent;
})(window.ThePlape);
