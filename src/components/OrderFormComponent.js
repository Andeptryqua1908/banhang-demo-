/**
 * OrderFormComponent.js
 * Biểu mẫu đặt hàng trực tuyến với đầy đủ 4 thông tin người mua theo yêu cầu,
 * đồng bộ trực tiếp với giỏ hàng, hỗ trợ chọn nhanh vật phẩm tại chỗ
 * và xuất phiếu xác nhận đơn hàng kèm VietQR & nội dung chuyển khoản chuẩn hóa.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class OrderFormComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.catalogService = deps.catalogService;
      this.cartService = deps.cartService;
      this.orderService = deps.orderService;
      this.siteConfig = deps.siteConfig;
      this.modalContainer = document.querySelector('#order-modal-root');
      this._latestOrder = null;
      this._isSubmitting = false;
    }

    render() {
      this.container.innerHTML = `
        <div class="order-layout">
          <div class="order-summary-panel">
            <div class="order-summary-panel__header">
              <div>
                <span class="eyebrow">Bước 01</span>
                <h3>Vật phẩm bạn muốn ủng hộ</h3>
              </div>
              <span class="order-count-pill" data-order-summary-count>0 món</span>
            </div>

            <div class="order-summary-body" data-order-cart-list></div>

            <div class="order-quick-pick">
              <div class="order-quick-pick__title">Chọn nhanh hoặc thêm vật phẩm khác:</div>
              <div class="order-quick-pick__chips">
                ${this.catalogService
          .getAll()
          .map(
            (p) => `
                    <button type="button" class="quick-chip" data-quick-add="${p.id}">
                      <span>+ ${ns.Utils.escapeHtml(p.name)}</span>
                      <small>${p.getFormattedPrice()}</small>
                    </button>
                  `
          )
          .join('')}
              </div>
            </div>

            <div class="order-summary-total">
              <div>
                <span>Tổng giá trị gây quỹ</span>
                <small>100% doanh thu đóng góp hoạt động gây quỹ của CLB</small>
              </div>
              <strong data-order-total>0đ</strong>
            </div>
            <p class="form-error" data-error-for="cart"></p>
          </div>

          <form class="order-form-panel" id="fundraiser-order-form" novalidate>
            <div class="order-form-panel__header">
              <span class="eyebrow">Bước 02</span>
              <h3>Thông tin người mua</h3>
              <p>Điền chính xác thông tin để Ban Tổ Chức xác nhận đơn và trao quà tận tay bạn nhé.</p>
            </div>

            <div class="form-grid">
              <div class="form-field">
                <label for="buyer-fullname">Họ và tên của bạn là gì? <span class="req">*</span></label>
                <input
                  id="buyer-fullname"
                  name="fullName"
                  type="text"
                  autocomplete="name"
                  placeholder="Nhập họ và tên đầy đủ của bạn"
                  required
                />
                <span class="form-error" data-error-for="fullName"></span>
              </div>

              <div class="form-field">
                <label for="buyer-class">Bạn học lớp nào? <span class="req">*</span></label>
                <input
                  id="buyer-class"
                  name="className"
                  type="text"
                  placeholder="Ví dụ: A2K27 - THPT chuyên Lê Quý Đôn"
                  required
                />
                <span class="form-error" data-error-for="className"></span>
              </div>

              <div class="form-field">
                <label for="buyer-fb">Link facebook của bạn là gì nè? <span class="req">*</span></label>
                <input
                  id="buyer-fb"
                  name="facebookUrl"
                  type="url"
                  placeholder="https://www.facebook.com/ten.cua.ban"
                  required
                />
                <span class="form-error" data-error-for="facebookUrl"></span>
              </div>

              <div class="form-field">
                <label for="buyer-email">Email của bạn là gì nhỉ? <span class="req">*</span></label>
                <input
                  id="buyer-email"
                  name="email"
                  type="email"
                  autocomplete="email"
                  placeholder="ban.cua.theplape@gmail.com"
                  required
                />
                <span class="form-error" data-error-for="email"></span>
              </div>

              <div class="form-field form-field--full">
                <span class="field-label">Hình thức thanh toán</span>
                <div class="payment-choice-grid">
                  <label class="payment-choice">
                    <input type="radio" name="paymentMethod" value="bank" checked />
                    <span class="payment-choice__box">
                      <strong>Chuyển khoản BIDV (VietQR)</strong>
                      <small>8817902750 · Phùng Vũ Thanh Thủy</small>
                    </span>
                  </label>
                  <label class="payment-choice">
                    <input type="radio" name="paymentMethod" value="cash" />
                    <span class="payment-choice__box">
                      <strong>Đóng tiền mặt trực tiếp</strong>
                      <small>Phòng 17 - 11 Văn, dãy D</small>
                    </span>
                  </label>
                </div>
              </div>

              <div class="form-field form-field--full">
                <label for="buyer-note">Ghi chú chọn mẫu Combo / Lời nhắn yêu thương</label>
                <textarea
                  id="buyer-note"
                  name="note"
                  rows="2"
                  placeholder="Nếu mua combo, hãy note số mẫu bạn thích. VD: Móc khóa mica: S1; Móc khóa charm: S3; Vòng tay handmade: S1"
                ></textarea>
              </div>
            </div>

            <div class="order-form__actions">
              <button type="submit" class="btn btn--executive btn--full" data-submit-btn>
                <span class="btn__spinner" aria-hidden="true"></span>
                <span data-submit-label>✦ XÁC NHẬN ĐẶT HÀNG GÂY QUỸ ✦</span>
              </button>
              <p class="order-form__footnote">
                Mở đơn từ <strong>12/12</strong> đến hết <strong>25/12</strong> · Bán offline từ <strong>22/12</strong> tại Tầng 1, sảnh A, THPT chuyên Lê Quý Đôn.
              </p>
            </div>
          </form>
        </div>
      `;

      this._renderCartSummary();
    }

    _renderCartSummary() {
      const listEl = this.container.querySelector('[data-order-cart-list]');
      const countEl = this.container.querySelector('[data-order-summary-count]');
      const totalEl = this.container.querySelector('[data-order-total]');
      if (!listEl || !countEl || !totalEl) return;

      const snapshot = this.cartService.getSnapshot();
      countEl.textContent = `${snapshot.totalQuantity} món`;
      totalEl.textContent = ns.Utils.formatCurrency(snapshot.totalAmount);

      if (snapshot.isEmpty) {
        listEl.innerHTML = `
          <div class="order-empty-hint">
            <img src="${this.siteConfig.stickers.frogHome}" alt="Sticker ThePlape" class="order-empty-hint__img" loading="lazy" />
            <div>
              <strong>Chưa có vật phẩm nào trong đơn hàng</strong>
              <p>Bạn có thể nhấn chọn nhanh các vật phẩm/combo bên dưới hoặc xem chi tiết ở mục Gian hàng phía trên.</p>
            </div>
          </div>
        `;
        return;
      }

      listEl.innerHTML = `
        <ul class="order-items-list">
          ${snapshot.items
          .map(
            (item) => `
              <li class="order-items-list__row">
                <div class="order-items-list__meta">
                  <strong>${ns.Utils.escapeHtml(item.product.name)}</strong>
                  <span>${item.product.getFormattedPrice()} × ${item.quantity}</span>
                </div>
                <div class="order-items-list__right">
                  <div class="qty-stepper qty-stepper--compact">
                    <button type="button" class="qty-stepper__btn" data-order-dec="${item.product.id}" aria-label="Giảm">−</button>
                    <span class="qty-stepper__value">${item.quantity}</span>
                    <button type="button" class="qty-stepper__btn" data-order-inc="${item.product.id}" aria-label="Tăng">+</button>
                  </div>
                  <strong class="order-items-list__price">${item.getFormattedSubtotal()}</strong>
                </div>
              </li>
            `
          )
          .join('')}
        </ul>
      `;
    }

    _clearErrors() {
      this.container.querySelectorAll('[data-error-for]').forEach((el) => {
        el.textContent = '';
      });
      this.container.querySelectorAll('.has-error').forEach((el) => {
        el.classList.remove('has-error');
      });
    }

    _showErrors(errors) {
      Object.entries(errors).forEach(([field, message]) => {
        const errEl = this.container.querySelector(`[data-error-for="${field}"]`);
        if (errEl) {
          errEl.textContent = message;
        }
        const input = this.container.querySelector(`[name="${field}"]`);
        if (input) {
          input.classList.add('has-error');
        }
      });
    }

    _setSubmittingState(isSubmitting) {
      this._isSubmitting = isSubmitting;
      const submitBtn = this.container.querySelector('[data-submit-btn]');
      const submitLabel = this.container.querySelector('[data-submit-label]');
      if (!submitBtn || !submitLabel) return;

      submitBtn.disabled = isSubmitting;
      submitBtn.classList.toggle('is-loading', isSubmitting);
      submitLabel.textContent = isSubmitting
        ? 'Đang gửi đơn hàng tới Ban Tổ Chức...'
        : '✦ XÁC NHẬN ĐẶT HÀNG GÂY QUỸ ✦';
    }

    _openConfirmationModal(order, syncStatus = 'local_only') {
      if (!this.modalContainer) return;
      this._latestOrder = order;
      const payment = this.siteConfig.payment;
      const isBank = order.paymentMethod === 'bank';

      let syncBannerHtml = '';
      if (syncStatus === 'synced' || syncStatus === 'sent_no_cors') {
        syncBannerHtml = `
          <div class="receipt-sync-badge receipt-sync-badge--ok">
            ✓ Thông tin đơn hàng đã được gửi tự động tới Ban Tổ Chức ThePlape
          </div>
        `;
      } else if (syncStatus === 'failed') {
        syncBannerHtml = `
          <div class="receipt-sync-badge receipt-sync-badge--warn">
            ⚠ Đường truyền tạm gián đoạn — bạn hãy bấm “Sao chép phiếu đơn hàng” và gửi cho Fanpage ThePlape để BTC xác nhận chắc chắn nhé!
          </div>
        `;
      }

      this.modalContainer.innerHTML = `
        <div class="modal-backdrop" data-modal-action="close"></div>
        <div class="modal-card modal-card--receipt" role="dialog" aria-modal="true" aria-labelledby="receipt-title">
          <button type="button" class="icon-close modal-card__close" data-modal-action="close" aria-label="Đóng">✕</button>

          <div class="receipt-header">
            <img src="${this.siteConfig.stickers.gingerbreadHappy}" alt="Hạnh phúc nhé - ThePlape" class="receipt-header__sticker" />
            <span class="eyebrow">Cảm ơn tấm lòng của bạn</span>
            <h3 id="receipt-title">Đặt hàng gây quỹ thành công!</h3>
            <p>Mã đơn hàng của bạn là <strong class="order-code-badge">${ns.Utils.escapeHtml(order.orderCode)}</strong></p>
            ${syncBannerHtml}
          </div>

          <div class="receipt-body">
            <div class="receipt-info-grid">
              <div>
                <span>Người mua</span>
                <strong>${ns.Utils.escapeHtml(order.buyer.fullName)}</strong>
              </div>
              <div>
                <span>Lớp / Trường</span>
                <strong>${ns.Utils.escapeHtml(order.buyer.className)}</strong>
              </div>
              <div>
                <span>Email</span>
                <strong>${ns.Utils.escapeHtml(order.buyer.email)}</strong>
              </div>
              <div>
                <span>Thanh toán</span>
                <strong>${ns.Utils.escapeHtml(order.getPaymentMethodLabel())}</strong>
              </div>
            </div>

            <div class="receipt-items">
              <h4>Chi tiết vật phẩm (${order.getTotalQuantity()} món)</h4>
              <ul>
                ${order.items
          .map(
            (i) => `
                    <li>
                      <span>${ns.Utils.escapeHtml(i.product.name)} × ${i.quantity}</span>
                      <strong>${i.getFormattedSubtotal()}</strong>
                    </li>
                  `
          )
          .join('')}
              </ul>
              <div class="receipt-total-row">
                <span>Tổng thanh toán</span>
                <strong>${order.getFormattedTotal()}</strong>
              </div>
            </div>

            ${isBank
          ? `
                <div class="receipt-payment-box">
                  <div class="receipt-qr-wrap">
                    <img src="${payment.qrImageUrl}" alt="Mã VietQR BIDV Phùng Vũ Thanh Thủy" />
                  </div>
                  <div class="receipt-bank-details">
                    <h4>Hướng dẫn chuyển khoản nhanh</h4>
                    <p>Ngân hàng: <strong>${payment.bankName}</strong></p>
                    <p>Chủ tài khoản: <strong>${payment.recipientName}</strong></p>
                    <p>
                      Số tài khoản: <strong>${payment.accountNumber}</strong>
                      <button type="button" class="mini-copy-btn" data-copy-text="${payment.accountNumber}">Sao chép STK</button>
                    </p>
                    <div class="transfer-note-box">
                      <span>Nội dung chuyển khoản gợi ý:</span>
                      <code>${ns.Utils.escapeHtml(order.getTransferContent())}</code>
                      <button type="button" class="mini-copy-btn" data-copy-text="${ns.Utils.escapeHtml(order.getTransferContent())}">Sao chép nội dung</button>
                    </div>
                  </div>
                </div>
              `
          : `
                <div class="receipt-cash-box">
                  <h4>Hướng dẫn thanh toán tiền mặt</h4>
                  <p>Bạn vui lòng mang mã đơn <strong>${ns.Utils.escapeHtml(order.orderCode)}</strong> đến gặp <strong>${payment.recipientName}</strong> tại <strong>${payment.cashLocation}</strong> (hoặc trực tiếp tại Gian hàng Offline Tầng 1, sảnh A từ 22/12 – 25/12).</p>
                </div>
              `
        }
          </div>

          <div class="receipt-footer">
            <button type="button" class="btn btn--gold-outline" data-modal-action="copy-summary">
              Sao chép phiếu đơn hàng
            </button>
            <button type="button" class="btn btn--primary" data-modal-action="close">
              Hoàn tất & Quay lại trang
            </button>
          </div>
        </div>
      `;

      this.modalContainer.classList.add('is-open');
      document.body.classList.add('no-scroll');
    }

    _closeConfirmationModal() {
      if (!this.modalContainer) return;
      this.modalContainer.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    bindEvents() {
      const form = this.container.querySelector('#fundraiser-order-form');

      this.container.addEventListener('click', (e) => {
        const quickBtn = e.target.closest('[data-quick-add]');
        if (quickBtn) {
          const id = quickBtn.dataset.quickAdd;
          const product = this.catalogService.getById(id);
          if (product) {
            this.cartService.addItem(id, 1);
            this.eventBus.emit('toast:show', {
              message: `Đã thêm “${product.name}” vào đơn hàng`,
              type: 'success',
              duration: 2000
            });
            const cartErr = this.container.querySelector('[data-error-for="cart"]');
            if (cartErr) cartErr.textContent = '';
          }
          return;
        }

        const incBtn = e.target.closest('[data-order-inc]');
        if (incBtn) {
          this.cartService.addItem(incBtn.dataset.orderInc, 1);
          return;
        }

        const decBtn = e.target.closest('[data-order-dec]');
        if (decBtn) {
          this.cartService.decrementItem(decBtn.dataset.orderDec);
        }
      });

      if (form) {
        form.addEventListener('input', (e) => {
          const name = e.target.name;
          if (!name) return;
          e.target.classList.remove('has-error');
          const errEl = this.container.querySelector(`[data-error-for="${name}"]`);
          if (errEl) errEl.textContent = '';
        });

        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (this._isSubmitting) return;
          this._clearErrors();

          const formData = new FormData(form);
          const rawBuyer = {
            fullName: formData.get('fullName'),
            className: formData.get('className'),
            facebookUrl: formData.get('facebookUrl'),
            email: formData.get('email'),
            note: formData.get('note')
          };
          const paymentMethod = formData.get('paymentMethod') || 'bank';

          this._setSubmittingState(true);
          try {
            const result = await this.orderService.submitOrder(rawBuyer, paymentMethod);
            if (!result.success) {
              this._showErrors(result.errors);
              this.eventBus.emit('toast:show', {
                message: 'Vui lòng kiểm tra lại thông tin đơn hàng trước khi gửi nhé!',
                type: 'warning'
              });
              return;
            }

            form.reset();
            this._openConfirmationModal(result.order, result.syncStatus);
            this.eventBus.emit('toast:show', {
              message:
                result.syncStatus === 'failed'
                  ? `Đã tạo mã đơn ${result.order.orderCode} (hãy sao chép gửi BTC nhé!)`
                  : `Đã gửi đơn ${result.order.orderCode} thành công!`,
              type: result.syncStatus === 'failed' ? 'warning' : 'success',
              duration: 3800
            });
          } finally {
            this._setSubmittingState(false);
          }
        });
      }

      if (this.modalContainer) {
        this.modalContainer.addEventListener('click', async (e) => {
          const copyBtn = e.target.closest('[data-copy-text]');
          if (copyBtn) {
            const ok = await ns.Utils.copyToClipboard(copyBtn.dataset.copyText);
            this.eventBus.emit('toast:show', {
              message: ok ? 'Đã sao chép vào bộ nhớ tạm!' : 'Không thể sao chép tự động.',
              type: ok ? 'success' : 'warning'
            });
            return;
          }

          const modalBtn = e.target.closest('[data-modal-action]');
          if (!modalBtn) return;

          const action = modalBtn.dataset.modalAction;
          if (action === 'close') {
            this._closeConfirmationModal();
          } else if (action === 'copy-summary' && this._latestOrder) {
            const ok = await ns.Utils.copyToClipboard(this._latestOrder.toPlainTextSummary());
            this.eventBus.emit('toast:show', {
              message: ok
                ? 'Đã sao chép toàn bộ phiếu đơn hàng!'
                : 'Không thể sao chép tự động, vui lòng chụp màn hình phiếu đơn.',
              type: ok ? 'success' : 'warning'
            });
          }
        });
      }

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && this.modalContainer && this.modalContainer.classList.contains('is-open')) {
          this._closeConfirmationModal();
        }
      });

      this.subscribe('cart:updated', () => this._renderCartSummary());
    }
  }

  ns.Components.OrderFormComponent = OrderFormComponent;
})(window.ThePlape);

