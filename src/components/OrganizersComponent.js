/**
 * OrganizersComponent.js
 * Hiển thị các thành viên Ban Tổ Chức kèm khung ảnh chân dung sang trọng
 * (tự động hiển thị ảnh thật khi điền avatarUrl tại src/data/organizers.data.js).
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class OrganizersComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.organizers = deps.organizers || [];
    }

    render() {
      this.container.innerHTML = `
        <div class="organizers-grid">
          ${this.organizers
            .map((member, idx) => {
              const portraitHtml = member.avatarUrl
                ? `<img src="${ns.Utils.escapeHtml(member.avatarUrl)}" alt="${ns.Utils.escapeHtml(member.name)}" class="organizer-card__photo" style="${ns.Utils.escapeHtml(member.getAvatarStyle())}" loading="lazy" />`
                : `
                  <div class="organizer-portrait-placeholder">
                    <span class="organizer-portrait-placeholder__initials">${ns.Utils.escapeHtml(member.getInitials())}</span>
                    <span class="organizer-portrait-placeholder__hint">Khung ảnh BTC · Sẵn sàng cập nhật</span>
                  </div>
                `;

              return `
                <article class="organizer-card" data-member-id="${ns.Utils.escapeHtml(member.id)}">
                  <div class="organizer-card__frame">
                    ${portraitHtml}
                    <span class="organizer-card__order">${String(idx + 1).padStart(2, '0')}</span>
                    ${
                      member.stickerAccent
                        ? `<img src="${ns.Utils.escapeHtml(member.stickerAccent)}" alt="" class="organizer-card__sticker" loading="lazy" aria-hidden="true" />`
                        : ''
                    }
                  </div>
                  <div class="organizer-card__body">
                    <span class="organizer-card__role">${ns.Utils.escapeHtml(member.role)}</span>
                    <h3 class="organizer-card__name">${ns.Utils.escapeHtml(member.name)}</h3>
                    <p class="organizer-card__quote">${ns.Utils.escapeHtml(member.quote)}</p>
                    <div class="organizer-card__links">
                      ${
                        member.phone
                          ? `<a href="tel:${ns.Utils.escapeHtml(member.phone)}" class="contact-chip">☎ ${ns.Utils.escapeHtml(member.phone)}</a>`
                          : ''
                      }
                      ${
                        member.facebookUrl
                          ? `<a href="${ns.Utils.escapeHtml(member.facebookUrl)}" target="_blank" rel="noopener noreferrer" class="contact-chip">Facebook ↗</a>`
                          : ''
                      }
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>
      `;
    }
  }

  ns.Components.OrganizersComponent = OrganizersComponent;
})(window.ThePlape);

