/**
 * App.js
 * Composition Root của ứng dụng ThePlape - Gian hàng gây quỹ.
 * Chịu trách nhiệm khởi tạo EventBus, các Service, Hiệu ứng và gắn kết toàn bộ UI Component.
 */
(function (ns) {
  class FundraiserApp {
    constructor() {
      this.eventBus = new ns.Core.EventBus();
      this.siteConfig = ns.Data.SiteConfig;

      // 1. Khởi tạo tầng Services (Business Logic)
      this.catalogService = new ns.Services.CatalogService(ns.Data.CatalogItems);
      this.cartService = new ns.Services.CartService(this.catalogService, this.eventBus);
      this.orderService = new ns.Services.OrderService(
        this.cartService,
        this.eventBus,
        this.siteConfig.orderWebhookUrl
      );
      this.minigameService = new ns.Services.MinigameService(
        ns.Data.MinigameRewards,
        this.siteConfig.orderWebhookUrl,
        this.eventBus
      );

      // 2. Khởi tạo hiệu ứng tuyết rơi & nhạc nền Giáng sinh
      this.snowfallEffect = new ns.Effects.SnowfallEffect('#snowfall-canvas');
      this.musicEffect = new ns.Effects.BackgroundMusicEffect(
        this.siteConfig.music,
        this.eventBus
      );

      // 3. Danh sách UI Components
      this.components = [];
    }

    init() {
      // Bật hiệu ứng tuyết rơi trừ khi người dùng cài đặt giảm chuyển động
      const prefersReducedMotion =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!prefersReducedMotion) {
        this.snowfallEffect.start();
      }

      const sharedDeps = {
        eventBus: this.eventBus,
        siteConfig: this.siteConfig,
        catalogService: this.catalogService,
        cartService: this.cartService,
        orderService: this.orderService,
        minigameService: this.minigameService,
        snowfallEffect: this.snowfallEffect,
        musicEffect: this.musicEffect,
        organizers: ns.Data.Organizers
      };

      const componentSpecs = [
        { Ctor: ns.Components.ToastComponent, selector: '#toast-root' },
        { Ctor: ns.Components.WelcomeModalComponent, selector: '#welcome-modal-root' },
        { Ctor: ns.Components.NavbarComponent, selector: '#site-header' },
        // { Ctor: ns.Components.TimelineComponent, selector: '#timeline-root' }, // Tạm ẩn phần Hành Trình Yêu Thương - bỏ comment để bật lại
        { Ctor: ns.Components.CatalogComponent, selector: '#catalog-root' },
        { Ctor: ns.Components.CartDrawerComponent, selector: '#cart-drawer-root' },
        { Ctor: ns.Components.OrderFormComponent, selector: '#order-root' },
        { Ctor: ns.Components.PaymentComponent, selector: '#payment-root' },
        { Ctor: ns.Components.LuckyWheelComponent, selector: '#minigame-root' },
        { Ctor: ns.Components.OrganizersComponent, selector: '#organizers-root' }
      ];

      this.components = componentSpecs.map(({ Ctor, selector }) => new Ctor(selector, sharedDeps).mount());

      this._initScrollReveal();
      this._initFloatingCartButton();
    }

    /**
     * Hiệu ứng hiện dần tinh tế khi cuộn trang qua từng phân khu
     */
    _initScrollReveal() {
      const elements = document.querySelectorAll('.reveal');
      if (!('IntersectionObserver' in window)) {
        elements.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );

      elements.forEach((el) => observer.observe(el));
    }

    /**
     * Kết nối nút giỏ hàng nổi góc dưới phải (rất tiện trên mobile)
     */
    _initFloatingCartButton() {
      const fab = document.querySelector('#floating-cart-btn');
      if (!fab) return;
      fab.addEventListener('click', () => {
        this.eventBus.emit('cart:toggle-drawer', true);
      });
    }
  }

  ns.App = FundraiserApp;

  document.addEventListener('DOMContentLoaded', () => {
    window.thePlapeApp = new FundraiserApp();
    window.thePlapeApp.init();
  });
})(window.ThePlape);

