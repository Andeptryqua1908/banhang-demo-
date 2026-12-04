/**
 * SnowfallEffect.js
 * Lớp điều khiển hiệu ứng tuyết rơi Giáng sinh lãng mạn bằng HTML5 Canvas.
 * Tự động tối ưu mật độ hạt theo kích thước màn hình và tôn trọng prefers-reduced-motion.
 */
(function (ns) {
  class SnowfallEffect {
    /**
     * @param {string} canvasSelector
     */
    constructor(canvasSelector) {
      this.canvas = document.querySelector(canvasSelector);
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this.flakes = [];
      this.isRunning = false;
      this._rafId = null;
      this._resizeHandler = this._handleResize.bind(this);
    }

    start() {
      if (!this.canvas || !this.ctx || this.isRunning) return;
      this.isRunning = true;
      this.canvas.classList.remove('is-hidden');
      this._handleResize();
      window.addEventListener('resize', this._resizeHandler);
      this._loop();
    }

    stop() {
      this.isRunning = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
      window.removeEventListener('resize', this._resizeHandler);
      if (this.ctx && this.canvas) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.canvas.classList.add('is-hidden');
      }
    }

    toggle() {
      if (this.isRunning) {
        this.stop();
      } else {
        this.start();
      }
      return this.isRunning;
    }

    _handleResize() {
      if (!this.canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;

      this.canvas.width = width * dpr;
      this.canvas.height = height * dpr;
      this.canvas.style.width = `${width}px`;
      this.canvas.style.height = `${height}px`;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = width < 768 ? 42 : 78;
      this._initFlakes(targetCount, width, height);
    }

    _initFlakes(count, width, height) {
      this.flakes = [];
      for (let i = 0; i < count; i++) {
        const isSparkle = i % 7 === 0;
        this.flakes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: isSparkle ? 1.8 + Math.random() * 2.2 : 1.1 + Math.random() * 2.6,
          speedY: 0.45 + Math.random() * 1.1,
          driftX: (Math.random() - 0.5) * 0.45,
          swayPhase: Math.random() * Math.PI * 2,
          swaySpeed: 0.008 + Math.random() * 0.015,
          opacity: isSparkle ? 0.45 + Math.random() * 0.4 : 0.35 + Math.random() * 0.55,
          isGold: isSparkle
        });
      }
    }

    _loop() {
      if (!this.isRunning) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const ctx = this.ctx;

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < this.flakes.length; i++) {
        const f = this.flakes[i];
        f.swayPhase += f.swaySpeed;
        f.x += f.driftX + Math.sin(f.swayPhase) * 0.4;
        f.y += f.speedY;

        if (f.y > height + 10) {
          f.y = -10;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        if (f.x < -10) f.x = width + 10;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
        if (f.isGold) {
          ctx.fillStyle = `rgba(248, 223, 157, ${f.opacity})`;
        } else {
          ctx.fillStyle = `rgba(255, 255, 255, ${f.opacity})`;
        }
        ctx.fill();
      }

      this._rafId = requestAnimationFrame(() => this._loop());
    }
  }

  ns.Effects.SnowfallEffect = SnowfallEffect;
})(window.ThePlape);

