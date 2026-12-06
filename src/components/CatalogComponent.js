/**
 * CatalogComponent.js
 * Hiển thị danh mục vật phẩm lẻ & combo gây quỹ, hỗ trợ lọc theo phân loại
 * và thao tác thêm/bớt số lượng trực tiếp vào giỏ hàng.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class CatalogComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.catalogService = deps.catalogService;
      this.cartService = deps.cartService;
      this.activeFilter = 'all';
    }

    render() {
      const filters = [
        { key: 'all', label: `Tất cả (${this.catalogService.getCountByCategory('all')})` },
        { key: 'single', label: `Vật phẩm lẻ (${this.catalogService.getCountByCategory('single')})` },
        { key: 'combo', label: `Combo gây quỹ (${this.catalogService.getCountByCategory('combo')})` }
      ];

      const singleProducts = this.catalogService.getByCategory('single');
      const comboProducts = this.catalogService.getByCategory('combo');
      const singleIndexMap = new Map(singleProducts.map((item, idx) => [item.id, idx + 1]));

      const comboNoteHtml = `
        <div class="combo-note-banner" role="note">
          <div class="combo-note-banner__icon" aria-hidden="true">✦</div>
          <div class="combo-note-banner__content">
            <strong>Lưu ý khi mua Combo:</strong>
            <p>
              Khi mua combo, các bạn hãy note lại số trong mỗi sản phẩm bạn thích vào mục <em>Ghi chú</em> khi đặt hàng.
              Ví dụ: <code>Móc khóa mica: S1; Móc khóa charm: S3; Vòng tay handmade: S1</code>
            </p>
          </div>
        </div>
      `;

      let catalogBodyHtml = '';
      if (this.activeFilter === 'all') {
        catalogBodyHtml = `
          <div class="catalog-grid">
            ${singleProducts
              .map((product) => this._renderProductCard(product, singleIndexMap.get(product.id) || null))
              .join('')}
          </div>
          <div class="catalog-combo-block">
            ${comboNoteHtml}
            <div class="catalog-grid">
              ${comboProducts.map((product) => this._renderProductCard(product, null)).join('')}
            </div>
          </div>
        `;
      } else if (this.activeFilter === 'combo') {
        catalogBodyHtml = `
          ${comboNoteHtml}
          <div class="catalog-grid">
            ${comboProducts.map((product) => this._renderProductCard(product, null)).join('')}
          </div>
        `;
      } else {
        catalogBodyHtml = `
          <div class="catalog-grid">
            ${singleProducts
              .map((product) => this._renderProductCard(product, singleIndexMap.get(product.id) || null))
              .join('')}
          </div>
        `;
      }

      this.container.innerHTML = `
        <div class="catalog-toolbar" role="tablist" aria-label="Phân loại vật phẩm">
          ${filters
            .map(
              (f) => `
              <button
                type="button"
                role="tab"
                aria-selected="${this.activeFilter === f.key}"
                class="filter-pill ${this.activeFilter === f.key ? 'is-active' : ''}"
                data-filter="${f.key}"
              >
                ${f.label}
              </button>
            `
            )
            .join('')}
        </div>

        ${catalogBodyHtml}
      `;
    }

    _renderProductCard(product, singleOrderNumber = null) {
      const qty = this.cartService.getItemQuantity(product.id);
      const includedItems = product.getIncludedItems();
      const isCombo = product.isCombo();

      const mediaHtml = product.imageUrl
        ? `<img src="${ns.Utils.escapeHtml(product.imageUrl)}" alt="${ns.Utils.escapeHtml(product.name)}" class="product-card__img" loading="lazy" />`
        : `
          <div class="product-placeholder">
            <div class="product-placeholder__frame">
              ${this._renderArtworkSvg(product.iconType)}
            </div>
            <span class="product-placeholder__note">Ảnh thiết kế đang cập nhật</span>
          </div>
        `;

      const comboListHtml =
        isCombo && includedItems.length > 0
          ? `
            <ul class="product-card__includes">
              ${includedItems.map((line) => `<li><span>✦</span> ${ns.Utils.escapeHtml(line)}</li>`).join('')}
            </ul>
          `
          : '';

      const actionHtml =
        qty > 0
          ? `
            <div class="qty-stepper" aria-label="Điều chỉnh số lượng ${ns.Utils.escapeHtml(product.name)}">
              <button type="button" class="qty-stepper__btn" data-action="dec" data-id="${product.id}" aria-label="Giảm số lượng">−</button>
              <span class="qty-stepper__value">${qty}</span>
              <button type="button" class="qty-stepper__btn" data-action="inc" data-id="${product.id}" aria-label="Tăng số lượng">+</button>
            </div>
          `
          : `
            <button type="button" class="btn btn--card-add" data-action="add" data-id="${product.id}">
              <span>+ Chọn mua</span>
            </button>
          `;

      const orderBadgeHtml =
        !isCombo && singleOrderNumber !== null
          ? `<span class="product-card__order-badge" aria-label="Vật phẩm lẻ số ${singleOrderNumber}">${singleOrderNumber}</span>`
          : '';

      return `
        <article class="product-card ${isCombo ? 'product-card--combo' : ''} ${qty > 0 ? 'is-selected' : ''}" data-product-id="${product.id}">
          <div class="product-card__media">
            ${mediaHtml}
            <div class="product-card__category-group">
              ${orderBadgeHtml}
              <span class="product-card__category">${ns.Utils.escapeHtml(product.getCategoryLabel())}</span>
            </div>
            ${product.tag ? `<span class="product-card__tag">${ns.Utils.escapeHtml(product.tag)}</span>` : ''}
          </div>
          <div class="product-card__body">
            <div class="product-card__header">
              <h3 class="product-card__name">${ns.Utils.escapeHtml(product.name)}</h3>
              <div class="product-card__price">${product.getFormattedPrice()}</div>
            </div>
            <p class="product-card__desc">${ns.Utils.escapeHtml(product.shortDesc)}</p>
            ${comboListHtml}
            <div class="product-card__footer">
              ${actionHtml}
            </div>
          </div>
        </article>
      `;
    }

    _renderArtworkSvg(iconType) {
      const svgs = {
        mica: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="40" cy="18" r="7" stroke="#f8df9d"/>
            <path d="M40 25v6" stroke="#f8df9d"/>
            <rect x="20" y="31" width="40" height="36" rx="10" fill="rgba(255,255,255,0.08)" stroke="#ffffff"/>
            <path d="M40 39l3.2 6.5 7.2 1-5.2 5 1.2 7.2-6.4-3.4-6.4 3.4 1.2-7.2-5.2-5 7.2-1L40 39Z" fill="rgba(248,223,157,0.35)" stroke="#f8df9d"/>
          </svg>
        `,
        charm: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="40" cy="18" r="6" stroke="#f8df9d"/>
            <path d="M40 24v8" stroke="#f8df9d"/>
            <path d="M40 32c11 0 18 8 18 18s-8 17-18 17-18-7-18-17 7-18 18-18Z" fill="rgba(255,255,255,0.08)" stroke="#ffffff"/>
            <path d="M40 41v18M31 50h18M34 44l12 12M46 44L34 56" stroke="#f8df9d" stroke-linecap="round"/>
          </svg>
        `,
        bracelet: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="40" cy="42" r="21" stroke="rgba(255,255,255,0.55)" stroke-dasharray="2 5"/>
            <circle cx="40" cy="21" r="4.5" fill="#f8df9d"/>
            <circle cx="55" cy="27" r="4.5" fill="#ffffff"/>
            <circle cx="61" cy="42" r="4.5" fill="#f8df9d"/>
            <circle cx="55" cy="57" r="4.5" fill="#ffffff"/>
            <circle cx="40" cy="63" r="4.5" fill="#f8df9d"/>
            <circle cx="25" cy="57" r="4.5" fill="#ffffff"/>
            <circle cx="19" cy="42" r="4.5" fill="#f8df9d"/>
            <circle cx="25" cy="27" r="4.5" fill="#ffffff"/>
          </svg>
        `,
        candle: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M40 13c4 6 6 9 6 13a6 6 0 1 1-12 0c0-4 2-7 6-13Z" fill="rgba(248,223,157,0.75)" stroke="#f8df9d"/>
            <path d="M40 26v6" stroke="#ffffff"/>
            <rect x="23" y="32" width="34" height="35" rx="6" fill="rgba(255,255,255,0.1)" stroke="#ffffff"/>
            <path d="M23 42c6 3 11 3 17 0s11-3 17 0" stroke="#f8df9d"/>
            <line x1="31" y1="53" x2="49" y2="53" stroke="rgba(255,255,255,0.65)" stroke-linecap="round"/>
          </svg>
        `,
        combo1: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="16" y="32" width="48" height="34" rx="5" fill="rgba(255,255,255,0.09)" stroke="#ffffff"/>
            <rect x="13" y="25" width="54" height="10" rx="3" fill="rgba(248,223,157,0.22)" stroke="#f8df9d"/>
            <path d="M40 25v41" stroke="#f8df9d"/>
            <path d="M40 25c-4-9-14-9-14-3 0 4 6 3 14 3Zm0 0c4-9 14-9 14-3 0 4-6 3-14 3Z" stroke="#f8df9d"/>
          </svg>
        `,
        combo2: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="16" y="32" width="48" height="34" rx="5" fill="rgba(255,255,255,0.09)" stroke="#ffffff"/>
            <rect x="13" y="25" width="54" height="10" rx="3" fill="rgba(248,223,157,0.22)" stroke="#f8df9d"/>
            <path d="M40 25v41" stroke="#f8df9d"/>
            <circle cx="28" cy="49" r="3" fill="#f8df9d"/>
            <circle cx="52" cy="49" r="3" fill="#f8df9d"/>
            <path d="M40 25c-4-9-14-9-14-3 0 4 6 3 14 3Zm0 0c4-9 14-9 14-3 0 4-6 3-14 3Z" stroke="#f8df9d"/>
          </svg>
        `,
        combo3: `
          <svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="14" y="34" width="52" height="33" rx="6" fill="rgba(248,223,157,0.14)" stroke="#f8df9d"/>
            <rect x="11" y="26" width="58" height="10" rx="3" fill="rgba(255,255,255,0.12)" stroke="#ffffff"/>
            <path d="M40 26v41" stroke="#f8df9d"/>
            <path d="M40 12l2.4 5 5.4.8-3.9 3.8.9 5.4-4.8-2.6-4.8 2.6.9-5.4-3.9-3.8 5.4-.8L40 12Z" fill="#f8df9d"/>
          </svg>
        `
      };
      return svgs[iconType] || svgs.combo1;
    }

    bindEvents() {
      this.container.addEventListener('click', (e) => {
        const filterBtn = e.target.closest('[data-filter]');
        if (filterBtn) {
          this.activeFilter = filterBtn.dataset.filter;
          this.render();
          return;
        }

        const actionBtn = e.target.closest('[data-action]');
        if (!actionBtn) return;

        const action = actionBtn.dataset.action;
        const id = actionBtn.dataset.id;
        const product = this.catalogService.getById(id);
        if (!product) return;

        if (action === 'add' || action === 'inc') {
          this.cartService.addItem(id, 1);
          if (action === 'add') {
            this.eventBus.emit('toast:show', {
              message: `Đã thêm “${product.name}” vào giỏ gây quỹ`,
              type: 'success',
              duration: 2400
            });
          }
        } else if (action === 'dec') {
          this.cartService.decrementItem(id);
        }
      });

      this.subscribe('cart:updated', () => {
        this.render();
      });
    }
  }

  ns.Components.CatalogComponent = CatalogComponent;
})(window.ThePlape);

