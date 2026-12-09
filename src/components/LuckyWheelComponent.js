/**
 * LuckyWheelComponent.js
 * Minigame tương tác "Vòng Quay May Mắn ThePlape" (Cách 2 - Quay Online có kiểm soát):
 * - Nhập Mã đơn hàng để xác thực 01 lượt quay nhận quà thật với Google Sheets.
 * - Trúng ô "Thêm Lượt Quay" tự động cộng +1 lượt.
 * - Trúng quà thật sinh Mã nhận quà (GIFT-XXXX), đồng bộ tab TrungThuong_ThePlape
 *   và hướng dẫn nhận quà tại Sảnh A (22/12 - 25/12) hoặc Phòng 17 - 11 Văn, dãy D.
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
      this.isVerifying = false;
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
              <button type="button" class="wheel-center-btn" data-action="spin" aria-label="Quay vòng quay may mắn" disabled>
                <span>QUAY</span>
              </button>
            </div>
            <img src="${this.siteConfig.stickers.santaWave}" alt="Ông già Noel ThePlape" class="wheel-stage__sticker" loading="lazy" />
          </div>

          <div class="wheel-panel">
            <div class="wheel-panel__head">
              <span class="eyebrow">Minigame Nhận Quà Thật · Kiểm Soát Qua Mã Đơn</span>
              <h3>Vòng Quay May Mắn Giáng Sinh</h3>
              <p>
                Mỗi đơn đặt hàng hợp lệ tại Gian hàng gây quỹ được tặng <strong>01 lượt quay nhận quà thật</strong>.
                Nhập mã đơn của bạn bên dưới để mở khóa vòng quay nhé!
              </p>
            </div>

            <form class="wheel-verify-box" data-verify-form novalidate>
              <label for="wheel-order-code" class="wheel-verify-box__label">
                Nhập Mã đơn hàng để mở khóa lượt quay <span class="req">*</span>
              </label>
              <div class="wheel-verify-box__row">
                <input
                  id="wheel-order-code"
                  name="orderCode"
                  type="text"
                  placeholder="Ví dụ: TP12-4829"
                  autocomplete="off"
                />
                <button type="submit" class="btn btn--primary btn--sm" data-verify-btn>
                  <span class="btn__spinner btn__spinner--light" aria-hidden="true"></span>
                  <span data-verify-label>Xác nhận mã</span>
                </button>
              </div>
              <div class="wheel-verify-status" data-verify-status></div>
            </form>

            <div class="wheel-session-bar is-hidden" data-session-bar></div>

            <div class="wheel-result-card" data-wheel-result>
              <div class="wheel-result-card__idle">
                <img src="${this.siteConfig.stickers.frogSanta}" alt="Ếch Noel ThePlape" class="wheel-result__sticker" />
                <div>
                  <strong>Sẵn sàng thử vận may mùa đông?</strong>
                  <p>
                    Sau khi đặt hàng thành công, nhập <strong>Mã đơn hàng</strong> ở ô trên để mở khóa lượt quay và nhận
                    <strong>Mã nhận quà (GIFT-XXXX)</strong> đổi quà tại gian hàng nhé!
                  </p>
                </div>
              </div>
            </div>

            <div class="wheel-controls">
              <button type="button" class="btn btn--executive" data-action="spin" disabled>
                <span>✦ QUAY NHẬN QUÀ NGAY ✦</span>
              </button>
              <span class="wheel-config-hint">
                Nhận quà tại <strong>Tầng 1, sảnh A, THPT chuyên LQD (22/12 – 25/12)</strong> hoặc <strong>Phòng 17 - 11 Văn, dãy D</strong>.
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
      this._syncSessionUI();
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

    _setVerifyLoading(loading) {
      this.isVerifying = loading;
      const btn = this.container.querySelector('[data-verify-btn]');
      const label = this.container.querySelector('[data-verify-label]');
      if (!btn || !label) return;
      btn.disabled = loading;
      btn.classList.toggle('is-loading', loading);
      label.textContent = loading ? 'Đang kiểm tra...' : 'Xác nhận mã';
    }

    _setVerifyStatus(message, type = 'info') {
      const statusEl = this.container.querySelector('[data-verify-status]');
      if (!statusEl) return;
      if (!message) {
        statusEl.innerHTML = '';
        return;
      }
      statusEl.innerHTML = `<p class="wheel-verify-msg wheel-verify-msg--${type}">${ns.Utils.escapeHtml(message)}</p>`;
    }

    _syncSessionUI() {
      const session = this.minigameService.getSession();
      const sessionBar = this.container.querySelector('[data-session-bar]');
      const canSpin = !this.isSpinning && Boolean(session && session.remainingSpins > 0);

      this._setSpinButtonsDisabled(!canSpin);

      if (!sessionBar) return;
      if (!session) {
        sessionBar.classList.add('is-hidden');
        sessionBar.innerHTML = '';
        return;
      }

      sessionBar.classList.remove('is-hidden');
      sessionBar.innerHTML = `
        <div class="wheel-session-bar__info">
          <strong>✦ ${ns.Utils.escapeHtml(session.fullName)}</strong>
          <span>Mã đơn: <code>${ns.Utils.escapeHtml(session.orderCode)}</code>${session.className ? ` · ${ns.Utils.escapeHtml(session.className)}` : ''}</span>
        </div>
        <span class="wheel-spins-pill ${session.remainingSpins > 0 ? 'has-spins' : ''}">
          Còn ${session.remainingSpins} lượt quay
        </span>
      `;
    }

    async handleVerifyOrder(rawCode) {
      if (this.isVerifying || this.isSpinning) return;
      this._setVerifyLoading(true);
      this._setVerifyStatus('');

      try {
        const result = await this.minigameService.verifyOrderCode(rawCode);
        if (!result.ok) {
          this.minigameService.clearSession();
          this._syncSessionUI();
          this._setVerifyStatus(result.message, 'error');

          // Nếu mã đơn đã quay trước đó và có trúng quà, hiển thị lại mã nhận quà cho người chơi
          if (result.existingClaim && result.existingClaim.rewardLabel) {
            this._renderExistingClaim(result.existingClaim);
          }

          this.eventBus.emit('toast:show', {
            message: result.message,
            type: 'warning',
            duration: 3400
          });
          return;
        }

        this._setVerifyStatus(result.message, 'success');
        this._syncSessionUI();
        this.eventBus.emit('toast:show', {
          message: `Đã mở khóa lượt quay cho mã đơn ${result.session.orderCode}!`,
          type: 'success',
          duration: 2800
        });
      } finally {
        this._setVerifyLoading(false);
      }
    }

    spin() {
      if (this.isSpinning) return;
      if (!this.minigameService.hasRemainingSpins()) {
        this.eventBus.emit('toast:show', {
          message: 'Vui lòng nhập Mã đơn hàng hợp lệ để mở khóa lượt quay nhé!',
          type: 'warning'
        });
        const input = this.container.querySelector('#wheel-order-code');
        if (input) input.focus();
        return;
      }

      const rewards = this.minigameService.getRewards();
      const count = rewards.length;
      if (count === 0) return;

      this.isSpinning = true;
      this._setSpinButtonsDisabled(true);

      const { index: pickedIndex, reward } = this.minigameService.pickWeightedReward();
      const sliceAngle = (Math.PI * 2) / count;
      const twoPi = Math.PI * 2;

      // Kim chỉ ở hướng 12 giờ (-Math.PI / 2). Tính góc dừng sao cho tâm lát cắt trùng kim chỉ.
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
        const eased = 1 - Math.pow(1 - progress, 3);

        this.currentRotation = startRotation + (targetRotation - startRotation) * eased;
        this._drawWheel();

        if (progress < 1) {
          requestAnimationFrame(animate);
        } else {
          this.currentRotation = targetRotation % twoPi;
          this._drawWheel();
          this.isSpinning = false;
          this._onSpinComplete(reward);
        }
      };

      requestAnimationFrame(animate);
    }

    async _onSpinComplete(reward) {
      this.lastReward = reward;
      const outcome = await this.minigameService.finalizeSpin(reward);
      this._renderResult(outcome);
      this._renderHistory();
      this._syncSessionUI();

      this.eventBus.emit('toast:show', {
        message: outcome.claimCode
          ? `Chúc mừng bạn đã trúng ${reward.label}! (Mã nhận quà: ${outcome.claimCode})`
          : `Chúc mừng! Bạn nhận được: ${reward.label}`,
        type: 'success',
        duration: 4200
      });
    }

    _renderExistingClaim(existing) {
      const box = this.container.querySelector('[data-wheel-result]');
      if (!box) return;

      const codeBlock = existing.claimCode
        ? `
          <div class="claim-code-box">
            <span>Mã nhận quà của bạn:</span>
            <strong>${ns.Utils.escapeHtml(existing.claimCode)}</strong>
            <button type="button" class="mini-copy-btn" data-copy-claim="${ns.Utils.escapeHtml(existing.claimCode)}">Sao chép mã</button>
          </div>
        `
        : '';

      const existingTitle =
        existing.claimCode && !/^chúc mừng/i.test(String(existing.rewardLabel || '').trim())
          ? `Chúc mừng bạn đã trúng ${existing.rewardLabel}!`
          : existing.rewardLabel;

      box.innerHTML = `
        <div class="wheel-result-card__win">
          <img src="${this.siteConfig.stickers.gingerbreadHappy}" alt="Sticker ThePlape" class="wheel-result__sticker" />
          <div>
            <span class="reward-tier">✦ Kết quả đã ghi nhận trước đó ✦</span>
            <h4>${ns.Utils.escapeHtml(existingTitle)}</h4>
            <p>Mã đơn này đã quay lúc ${ns.Utils.escapeHtml(existing.spunAt || '')}.</p>
            ${codeBlock}
          </div>
        </div>
      `;
    }

    _renderResult({ reward, claimCode, remainingSpins, syncStatus }) {
      const box = this.container.querySelector('[data-wheel-result]');
      if (!box) return;

      const tierBadge =
        reward.tier === 'jackpot'
          ? '<span class="reward-tier reward-tier--jackpot">★ Giải Đặc Biệt ★</span>'
          : reward.grantsExtraSpin
          ? '<span class="reward-tier reward-tier--special">✦ Tặng Thêm +1 Lượt Quay ✦</span>'
          : reward.isPhysicalPrize
          ? '<span class="reward-tier reward-tier--special">✦ Quà Xinh ThePlape ✦</span>'
          : '<span class="reward-tier">❄ Lời Chúc Giáng Sinh ❄</span>';

      const claimHtml = claimCode
        ? `
          <div class="claim-code-box">
            <div>
              <span>Mã nhận quà của bạn:</span>
              <strong>${ns.Utils.escapeHtml(claimCode)}</strong>
            </div>
            <button type="button" class="mini-copy-btn" data-copy-claim="${ns.Utils.escapeHtml(claimCode)}">
              Sao chép mã
            </button>
          </div>
          <p class="claim-guide">
            Mang mã <strong>${ns.Utils.escapeHtml(claimCode)}</strong> đến <strong>Tầng 1, sảnh A (22/12 – 25/12)</strong> hoặc <strong>Phòng 17 - 11 Văn, dãy D</strong> để BTC đối chiếu Google Sheets và trao quà tận tay nhé!
          </p>
        `
        : reward.grantsExtraSpin
        ? `<p class="claim-guide">Bạn đang còn <strong>${remainingSpins} lượt quay</strong> — bấm quay tiếp ngay nào!</p>`
        : '';

      const syncHtml =
        syncStatus === 'synced' || syncStatus === 'sent_no_cors'
          ? '<span class="wheel-sync-tag wheel-sync-tag--ok">✓ Đã lưu kết quả về Google Sheets BTC</span>'
          : syncStatus === 'failed'
          ? '<span class="wheel-sync-tag wheel-sync-tag--warn">⚠ Hãy chụp màn hình mã nhận quà gửi Fanpage BTC nhé!</span>'
          : '';

      const rewardHeading = reward.isPhysicalPrize
        ? `Chúc mừng bạn đã trúng ${reward.label}!`
        : reward.label;

      box.innerHTML = `
        <div class="wheel-result-card__win">
          <img src="${ns.Utils.escapeHtml(reward.stickerUrl)}" alt="Sticker ThePlape" class="wheel-result__sticker is-pop" />
          <div>
            ${tierBadge}
            <h4>${ns.Utils.escapeHtml(rewardHeading)}</h4>
            <p>${ns.Utils.escapeHtml(reward.description)}</p>
            ${claimHtml}
            ${syncHtml}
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
        <div class="wheel-history__title">Lịch sử quay trong phiên:</div>
        <ul class="wheel-history__list">
          ${history
            .slice(0, 4)
            .map(
              (item) => `
              <li>
                <span>${ns.Utils.escapeHtml(item.reward.label)}${item.claimCode ? ` · <strong>${ns.Utils.escapeHtml(item.claimCode)}</strong>` : ''}</span>
                <time>${ns.Utils.escapeHtml(item.spunAt)}</time>
              </li>
            `
            )
            .join('')}
        </ul>
      `;
    }

    _setSpinButtonsDisabled(disabled) {
      this.container.querySelectorAll('[data-action="spin"]').forEach((btn) => {
        btn.disabled = disabled;
      });
    }

    bindEvents() {
      const verifyForm = this.container.querySelector('[data-verify-form]');
      if (verifyForm) {
        verifyForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const input = verifyForm.querySelector('#wheel-order-code');
          this.handleVerifyOrder(input ? input.value : '');
        });
      }

      this.container.addEventListener('click', async (e) => {
        const copyBtn = e.target.closest('[data-copy-claim]');
        if (copyBtn) {
          const code = copyBtn.dataset.copyClaim;
          const ok = await ns.Utils.copyToClipboard(code);
          this.eventBus.emit('toast:show', {
            message: ok ? `Đã sao chép mã nhận quà: ${code}` : 'Không thể sao chép tự động.',
            type: ok ? 'success' : 'warning'
          });
          return;
        }

        const spinBtn = e.target.closest('[data-action="spin"]');
        if (spinBtn) {
          this.spin();
        }
      });

      // Tự động điền sẵn Mã đơn hàng vào ô Minigame ngay khi học sinh vừa đặt hàng xong
      this.subscribe('order:created', (payload) => {
        const order = payload && payload.order ? payload.order : payload;
        if (!order || !order.orderCode) return;
        const input = this.container.querySelector('#wheel-order-code');
        if (input) {
          input.value = order.orderCode;
          this._setVerifyStatus(
            `Đã tự điền mã đơn ${order.orderCode} của bạn — bấm “Xác nhận mã” để mở khóa lượt quay nhận quà nhé!`,
            'success'
          );
        }
      });
    }
  }

  ns.Components.LuckyWheelComponent = LuckyWheelComponent;
})(window.ThePlape);
