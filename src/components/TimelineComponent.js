/**
 * TimelineComponent.js
 * Render các mốc thời gian chiến dịch (12/12 -> 22/12 -> 25/12) và địa điểm bán offline.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class TimelineComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.siteConfig = deps.siteConfig;
    }

    render() {
      const itemsHtml = this.siteConfig.timeline
        .map(
          (ev, idx) => `
          <article class="timeline-card ${ev.highlight ? 'timeline-card--highlight' : ''}">
            <div class="timeline-card__top">
              <span class="timeline-card__badge">${ns.Utils.escapeHtml(ev.badge)}</span>
              <span class="timeline-card__index">0${idx + 1}</span>
            </div>
            <div class="timeline-card__date">${ns.Utils.escapeHtml(ev.dateLabel)}</div>
            <h3 class="timeline-card__title">${ns.Utils.escapeHtml(ev.title)}</h3>
            <p class="timeline-card__desc">${ns.Utils.escapeHtml(ev.description)}</p>
          </article>
        `
        )
        .join('');

      this.container.innerHTML = `
        <div class="timeline-grid">
          ${itemsHtml}
        </div>
        <div class="location-banner">
          <div class="location-banner__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/>
              <circle cx="12" cy="9.5" r="2.5"/>
            </svg>
          </div>
          <div class="location-banner__content">
            <span class="location-banner__label">Địa điểm bán gian hàng Offline</span>
            <strong class="location-banner__value">${ns.Utils.escapeHtml(this.siteConfig.location)}</strong>
          </div>
          <a href="#order-section" class="btn btn--gold-outline btn--sm">Đặt trước ngay</a>
        </div>
      `;
    }
  }

  ns.Components.TimelineComponent = TimelineComponent;
})(window.ThePlape);

