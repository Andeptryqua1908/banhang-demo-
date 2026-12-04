/**
 * LuckyWheelComponent.js
 * Minigame tương tác "Vòng Quay May Mắn ThePlape" dựng bằng HTML5 Canvas,
 * sử dụng MinigameService để chọn phần thưởng ngẫu nhiên có trọng số,
 * hoạt ảnh quay mượt mà (cubic ease-out) và bảng hiển thị kết quả kèm sticker.
 */
(function (ns) {
  const { BaseComponent } = ns.Core;

  class LuckyWheelComponent extends BaseComponent {
    constructor(selector, deps) {
      super(selector, deps);
      this.minigameService = deps.minigameService;
      this.siteConfig = deps.siteConfig;
      this.currentRotation = 0; // radian
      this.isSpinning = false;
      this.lastReward = null;
      this.canvas = null;
      this.ctx = null;
    }

    render() {
      this.container.innerHTML = `
        <div class="wheel-grid">
          <div class="wheel-stage">
            <div class="wheel-pointer" aria-hidden="true"></div>
            <div class="wheel-frame">
              <canvas id="lucky-wheel-canvas" width="440" height="440" aria-label="Vòng quay may mắn ThePlape"></canvas>
              <button type="button" class="wheel-center-btn" data-action="spin" aria-label="Quay vòng quay may mắn">
                <span>QUAY</span>
              </button>
            </div>
            <img src="${this.siteConfig.stickers.santaWave}" alt="Ông già Noel ThePlape" class="wheel-stage__sticker" loading="lazy" />
          </div>

          <div class="wheel-panel">
            <div class="wheel-panel__head">
              <span class="eyebrow">Minigame Random · Tích hợp trực tuyến</span>
              <h3>Vòng Quay May Mắn Giáng Sinh</h3>
              <p>
                Thử vận may ngay trên website hoặc ghé trực tiếp gian hàng Offline (22/12 – 25/12) để quyên góp quỹ từ thiện và quay nhận quà thật từ ThePlape!
              </p>
            </div>

            <div class="wheel-result-card" data-wheel-result>
              <div class="wheel-result-card__idle">
                <img src="${this.siteConfig.stickers.frogSanta}" alt="Ếch Noel ThePlape" class="wheel-result__sticker" />
                <div>
                  <strong>Sẵn sàng thử vận may mùa đông?</strong>
                  <p>Nhấn nút <em>“Quay ngay”</em> để nhận lời chúc ngọt ngào hoặc phần quà bí mật ngẫu nhiên từ CLB.</p>
                </div>
              </div>
            </div>

            <div class="wheel-controls">
              <button type="button" class="btn btn--executive" data-action="spin">
                <span>✦ QUAY THỬ VẬN MAY ✦</span>
              </button>
              <span class="wheel-config-hint">
                * Nội dung ô thưởng có thể cập nhật linh hoạt tại <code>src/data/minigame.data.js</code>
              </span>
            </div>

            <div class="wheel-history" data-wheel-history></div>
          </div>
        </div>
      `;

      this.canvas = this.container.querySelector('#lucky-wheel-canvas');
      this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
      this._setupHiDpiCanvas();
      this._drawWheel();
      this._renderHistory();
    }

    _setupHiDpiCanvas() {
      if (!this.canvas || !this.ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 440;
      this.canvas.width = size * dpr;
      this.canvas.height = size * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    _drawWheel() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      const rewards = this.minigameService.getRewards();
      const count = rewards.length;
      if (count === 0) return;

      const size = 440;
      const cx = size / 2;
      const cy = size / 2;
      const outerRadius = 204;
      const wheelRadius = 188;
      const sliceAngle = (Math.PI * 2) / count;

      ctx.clearRect(0, 0, size, size);

      // Viền ngoài vàng ánh kim sang trọng
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
      const rimGrad = ctx.createLinearGradient(0, 0, size, size);
      rimGrad.addColorStop(0, '#f8df9d');
      rimGrad.addColorStop(0.5, '#c99335');
      rimGrad.addColorStop(1, '#f8df9d');
      ctx.fillStyle = rimGrad;
      ctx.fill();

      // Viền đỏ trầm bên trong
      ctx.beginPath();
      ctx.arc(cx, cy, wheelRadius + 5, 0, Math.PI * 2);
      ctx.fillStyle = '#470100';
      ctx.fill();
      ctx.restore();

      // Vẽ từng lát cắt phần thưởng
      for (let i = 0; i < count; i++) {
        const reward = rewards[i];
        const startAngle = this.currentRotation + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, wheelRadius, startAngle, endAngle);
        ctx.closePath();
        ctx.fillStyle = reward.color;
        ctx.fill();

        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(248, 223, 157, 0.55)';
        ctx.stroke();

        // Nhãn chữ trên từng lát cắt
        ctx.translate(cx, cy);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = reward.textColor || '#ffffff';
        ctx.font = '600 15px "Crimson Pro", "Times New Roman", serif';
        ctx.fillText(reward.shortLabel, wheelRadius - 18, 0);
        ctx.restore();
      }

      // Đèn chấm vàng quanh viền bánh xe
      const bulbCount = 24;
      for (let b = 0; b < bulbCount; b++) {
        const angle = (b / bulbCount) * Math.PI * 2 + this.currentRotation * 0.25;
        const bx = cx + Math.cos(angle) * (wheelRadius + 10);
        const by = cy + Math.sin(angle) * (wheelRadius + 10);
        ctx.beginPath();
        ctx.arc(bx, by, b % 2 === 0 ? 3.2 : 2.2, 0, Math.PI * 2);
        ctx.fillStyle = b % 2 === 0 ? '#ffffff' : '#4a0100';
        ctx.fill();
      }
    }

    spin() {
      if (this.isSpinning) return;
      const rewards = this.minigameService.getRewards();
      const count = rewards.length;
      if (count === 0) return;

      this.isSpinning = true;
      this._setButtonsDisabled(true);

      const { index: pickedIndex, reward } = this.minigameService.pickWeightedReward();
      const sliceAngle = (Math.PI * 2) / count;
      const twoPi = Math.PI * 2;

      // Kim chỉ ở hướng 12 giờ (-Math.PI / 2). Tính góc dừng sao cho tâm lát cắt (kèm lệch tự nhiên) trùng kim chỉ.
      const randomJitter = (Math.random() - 0.5) * sliceAngle * 0.55;
      const desiredMod =
        ((-Math.PI / 2 - (pickedIndex + 0.5) * sliceAngle + randomJitter) % twoPi + twoPi) % twoPi;
      const currentMod = ((this.currentRotation % twoPi) + twoPi) % twoPi;
      let delta = (desiredMod - currentMod + twoPi) % twoPi;
      if (delta < 0.2) delta += twoPi;

      const extraTurns = (5 + Math.floor(Math.random() * 2)) * twoPi;
      const startRotation = this.currentRotation;
      const targetRotation = startRotation + extraTurns + delta;

      const duration = 4600;
      const startTime = performance.now();

      const animate = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Cubic ease-out mượt mà như bánh xe thật
        const eased = 1 - Math.pow(1 - progress, 3);

        this.currentRotation = startRotation + (targetRotation - startRotation) * eased;
        this._drawWheel();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.currentRotation = targetRotation % twoPi;
          this._drawWheel();
          this.isSpinning = false;
          this._setButtonsDisabled(false);
          this._onSpinComplete(reward);
        }
      };

      requestAnimationFrame(animate);
    }

    _onSpinComplete(reward) {
      this.lastReward = reward;
      this.minigameService.recordResult(reward);
      this._renderResult(reward);
      this._renderHistory();

      this.eventBus.emit('toast:show', {
        message: `Chúc mừng! Bạn nhận được: ${reward.label}`,
        type: 'success',
        duration: 3600
      });
    }

    _renderResult(reward) {
      const box = this.container.querySelector('[data-wheel-result]');
      if (!box) return;

      const tierBadge =
        reward.tier === 'jackpot'
          ? '<span class="reward-tier reward-tier--jackpot">★ Giải Đặc Biệt ★</span>'
          : reward.tier === 'special'
          ? '<span class="reward-tier reward-tier--special">✦ Quà Xinh ThePlape ✦</span>'
          : '<span class="reward-tier">❄ Lời Chúc Giáng Sinh ❄</span>';

      box.innerHTML = `
        <div class="wheel-result-card__win">
          <img src="${ns.Utils.escapeHtml(reward.stickerUrl)}" alt="Sticker ThePlape" class="wheel-result__sticker is-pop" />
          <div>
            ${tierBadge}
            <h4>${ns.Utils.escapeHtml(reward.label)}</h4>
            <p>${ns.Utils.escapeHtml(reward.description)}</p>
          </div>
        </div>
      `;
    }

    _renderHistory() {
      const historyEl = this.container.querySelector('[data-wheel-history]');
      if (!historyEl) return;
      const history = this.minigameService.getHistory();

      if (history.length === 0) {
        historyEl.innerHTML = '';
        return;
      }

      historyEl.innerHTML = `
        <div class="wheel-history__title">Lịch sử quay gần đây:</div>
        <ul class="wheel-history__list">
          ${history
            .slice(0, 4)
            .map(
              (item) => `
              <li>
                <span>${ns.Utils.escapeHtml(item.reward.label)}</span>
                <time>${ns.Utils.escapeHtml(item.spunAt)}</time>
              </li>
            `
            )
            .join('')}
        </ul>
      `;
    }

    _setButtonsDisabled(disabled) {
      this.container.querySelectorAll('[data-action="spin"]').forEach((btn) => {
        btn.disabled = disabled;
      });
    }

    bindEvents() {
      this.container.addEventListener('click', (e) => {
        const spinBtn = e.target.closest('[data-action="spin"]');
        if (spinBtn) {
          this.spin();
        }
      });
    }
  }

  ns.Components.LuckyWheelComponent = LuckyWheelComponent;
})(window.ThePlape);

