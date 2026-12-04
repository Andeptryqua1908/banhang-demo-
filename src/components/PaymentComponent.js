/**
 * PaymentComponent.js
 * Hiển thị khu vực thông tin chuyển khoản (kèm ảnh VietQR BIDV chính thức)
 * và hướng dẫn đóng tiền mặt trực tiếp.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class PaymentComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.siteConfig = deps.siteConfig;
    }

    render() {
      const p = this.siteConfig.payment;

      this.container.innerHTML = `
        <div class="payment-grid">
          <div class="payment-qr-card">
            <div class="payment-qr-card__badge">BIDV · VietQR Chính Thức</div>
            <div class="payment-qr-card__frame">
              <img src="${p.qrImageUrl}" alt="Mã QR chuyển khoản BIDV - ${ns.Utils.escapeHtml(p.recipientName)}" />
            </div>
            <p class="payment-qr-card__caption">
              Mở ứng dụng ngân hàng bất kỳ để quét mã VietQR nhanh chóng và chính xác.
            </p>
          </div>

          <div class="payment-info-card">
            <div class="payment-info-card__head">
              <span class="eyebrow">Minh bạch · Trực tiếp tới thủ quỹ CLB</span>
              <h3>THÔNG TIN NHẬN TIỀN</h3>
            </div>

            <dl class="payment-table">
              <div class="payment-table__row">
                <dt>Người nhận</dt>
                <dd><strong>${ns.Utils.escapeHtml(p.recipientName)}</strong></dd>
              </div>
              <div class="payment-table__row">
                <dt>Link Facebook</dt>
                <dd>
                  <a href="${ns.Utils.escapeHtml(p.facebookUrl)}" target="_blank" rel="noopener noreferrer" class="text-link">
                    ${ns.Utils.escapeHtml(p.facebookLabel)} ↗
                  </a>
                </dd>
              </div>
              <div class="payment-table__row">
                <dt>Tiền mặt</dt>
                <dd><strong>${ns.Utils.escapeHtml(p.cashLocation)}</strong></dd>
              </div>
              <div class="payment-table__row payment-table__row--highlight">
                <dt>Chuyển khoản</dt>
                <dd class="payment-bank-value">
                  <div>
                    <strong class="bank-stk">${ns.Utils.escapeHtml(p.accountNumber)}</strong>
                    <span class="bank-name">${ns.Utils.escapeHtml(p.bankName)} · ${ns.Utils.escapeHtml(p.bankFullName)}</span>
                  </div>
                  <button type="button" class="btn btn--gold-outline btn--sm" data-copy-stk="${ns.Utils.escapeHtml(p.accountNumber)}">
                    Sao chép STK
                  </button>
                </dd>
              </div>
            </dl>

            <div class="payment-note">
              <img src="${this.siteConfig.stickers.reindeerWater}" alt="Sticker Tuần lộc ThePlape" class="payment-note__sticker" loading="lazy" />
              <div>
                <strong>Lưu ý nhỏ khi chuyển khoản:</strong>
                <p>Ghi rõ <em>Họ tên + Lớp + Mã đơn</em> (hoặc tên vật phẩm) để BTC xác nhận nhanh nhất. Bạn cũng có thể nhắn tin trực tiếp qua Facebook thủ quỹ nếu cần hỗ trợ.</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    bindEvents() {
      this.container.addEventListener('click', async (e) => {
        const copyBtn = e.target.closest('[data-copy-stk]');
        if (!copyBtn) return;

        const stk = copyBtn.dataset.copyStk;
        const ok = await ns.Utils.copyToClipboard(stk);
        this.eventBus.emit('toast:show', {
          message: ok
            ? `Đã sao chép số tài khoản BIDV: ${stk}`
            : 'Không thể sao chép tự động, vui lòng nhập 8817902750.',
          type: ok ? 'success' : 'warning'
        });
      });
    }
  }

  ns.Components.PaymentComponent = PaymentComponent;
})(window.ThePlape);

