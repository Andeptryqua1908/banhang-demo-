/**
 * MinigameService.js
 * Xử lý xác thực mã đơn hàng với Google Sheets (mỗi đơn 01 lượt quay nhận quà thật),
 * chọn phần thưởng ngẫu nhiên có trọng số, sinh mã nhận quà GIFT-XXXX
 * và đồng bộ kết quả trúng thưởng sang tab TrungThuong_ThePlape trên Google Sheets.
 */
(function (ns) {
  const USED_SPINS_KEY = 'theplape_used_spins_v1';
  const REQUEST_TIMEOUT_MS = 12000;

  class MinigameService {
    /**
     * @param {ThePlape.Models.MinigameReward[]} rewards
     * @param {string} [webhookUrl]
     * @param {ThePlape.Core.EventBus} [eventBus]
     */
    constructor(rewards = [], webhookUrl = '', eventBus = null) {
      this._rewards = rewards;
      this._webhookUrl = String(webhookUrl || '').trim();
      this.eventBus = eventBus;
      this._history = [];
      this._session = null; // { orderCode, fullName, className, email, remainingSpins }
    }

    getRewards() {
      return [...this._rewards];
    }

    getHistory() {
      return [...this._history];
    }

    getSession() {
      return this._session ? { ...this._session } : null;
    }

    hasRemainingSpins() {
      return Boolean(this._session && this._session.remainingSpins > 0);
    }

    clearSession() {
      this._session = null;
    }

    /**
     * Sinh mã nhận quà duy nhất (VD: GIFT-4829)
     */
    generateClaimCode() {
      const rand = Math.floor(1000 + Math.random() * 9000);
      return `GIFT-${rand}`;
    }

    /**
     * Chuẩn hóa mã đơn người dùng nhập (in hoa, bỏ khoảng trắng thừa)
     */
    normalizeOrderCode(rawCode) {
      return String(rawCode || '').trim().toUpperCase();
    }

    /**
     * Xác thực mã đơn hàng với Google Apps Script (kiểm tra đơn tồn tại & còn lượt quay)
     * @param {string} rawOrderCode
     * @returns {Promise<{ ok: boolean, message?: string, session?: Object, existingClaim?: Object }>}
     */
    async verifyOrderCode(rawOrderCode) {
      const orderCode = this.normalizeOrderCode(rawOrderCode);
      if (!orderCode || orderCode.length < 4) {
        return {
          ok: false,
          message: 'Vui lòng nhập mã đơn hàng hợp lệ (VD: TP12-4829).'
        };
      }

      // Kiểm tra nhanh trên Google Apps Script nếu đã cấu hình webhookUrl
      if (this._webhookUrl) {
        const remote = await this._postJson({
          action: 'verify_spin',
          orderCode
        });

        if (remote && remote.ok === true) {
          this._session = {
            orderCode,
            fullName: (remote.buyer && remote.buyer.fullName) || 'Bạn học sinh ThePlape',
            className: (remote.buyer && remote.buyer.className) || '',
            email: (remote.buyer && remote.buyer.email) || '',
            remainingSpins: Number(remote.remainingSpins || 1)
          };
          return {
            ok: true,
            session: this.getSession(),
            message: remote.message || 'Xác thực thành công! Bạn có 01 lượt quay nhận quà.'
          };
        }

        if (remote && remote.ok === false) {
          return {
            ok: false,
            reason: remote.reason || 'invalid',
            message: remote.message || 'Mã đơn hàng chưa hợp lệ hoặc đã sử dụng hết lượt quay.',
            existingClaim: remote.existingClaim || null
          };
        }

        // Trường hợp mạng lỗi khi gọi server -> kiểm tra fallback trong đơn hàng vừa đặt ở máy này
        const localMatch = this._findLocalOrder(orderCode);
        if (localMatch && !this._isLocallyUsed(orderCode)) {
          this._session = {
            orderCode,
            fullName: (localMatch.buyer && localMatch.buyer.fullName) || 'Bạn học sinh ThePlape',
            className: (localMatch.buyer && localMatch.buyer.className) || '',
            email: (localMatch.buyer && localMatch.buyer.email) || '',
            remainingSpins: 1
          };
          return {
            ok: true,
            session: this.getSession(),
            message: 'Đã xác nhận mã đơn trên máy của bạn! Bạn có 01 lượt quay.'
          };
        }

        return {
          ok: false,
          message:
            'Không thể kết nối máy chủ kiểm tra mã đơn. Hãy kiểm tra lại kết nối mạng hoặc thử lại sau vài giây.'
        };
      }

      // Chế độ chạy cục bộ (chưa gắn webhookUrl): kiểm tra theo đơn đã lưu trên localStorage
      const localMatch = this._findLocalOrder(orderCode);
      if (!localMatch) {
        return {
          ok: false,
          message: 'Chưa tìm thấy mã đơn hàng này. Hãy đặt hàng ở mục phía trên trước để nhận mã đơn nhé!'
        };
      }
      if (this._isLocallyUsed(orderCode)) {
        return {
          ok: false,
          message: 'Mã đơn hàng này đã sử dụng hết lượt quay rồi!'
        };
      }

      this._session = {
        orderCode,
        fullName: (localMatch.buyer && localMatch.buyer.fullName) || 'Bạn học sinh ThePlape',
        className: (localMatch.buyer && localMatch.buyer.className) || '',
        email: (localMatch.buyer && localMatch.buyer.email) || '',
        remainingSpins: 1
      };

      return {
        ok: true,
        session: this.getSession(),
        message: 'Xác thực thành công! Bạn có 01 lượt quay nhận quà.'
      };
    }

    /**
     * Chọn ngẫu nhiên 1 chỉ số phần thưởng dựa trên thuộc tính weight
     * @returns {{ index: number, reward: ThePlape.Models.MinigameReward }}
     */
    pickWeightedReward() {
      if (this._rewards.length === 0) {
        throw new Error('Danh sách phần thưởng minigame đang trống.');
      }

      const totalWeight = this._rewards.reduce((sum, r) => sum + r.weight, 0);
      let threshold = Math.random() * totalWeight;
      let pickedIndex = 0;

      for (let i = 0; i < this._rewards.length; i++) {
        threshold -= this._rewards[i].weight;
        if (threshold <= 0) {
          pickedIndex = i;
          break;
        }
      }

      const reward = this._rewards[pickedIndex];
      return { index: pickedIndex, reward };
    }

    /**
     * Hoàn tất lượt quay, trừ/cộng lượt, sinh mã nhận quà và đồng bộ về Google Sheets
     * @param {ThePlape.Models.MinigameReward} reward
     */
    async finalizeSpin(reward) {
      const session = this._session;
      const claimCode = reward.isPhysicalPrize ? this.generateClaimCode() : '';
      const spunAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
      const submittedAtVN = new Date().toLocaleString('vi-VN', {
        timeZone: 'Asia/Ho_Chi_Minh',
        hour12: false
      });

      if (session) {
        session.remainingSpins = Math.max(0, session.remainingSpins - 1);
        if (reward.grantsExtraSpin) {
          session.remainingSpins += 1;
        }
        if (session.remainingSpins === 0) {
          this._markLocallyUsed(session.orderCode, reward.label, claimCode);
        }
      }

      this._history.unshift({
        reward,
        claimCode,
        orderCode: session ? session.orderCode : '',
        spunAt
      });
      if (this._history.length > 8) {
        this._history.pop();
      }

      let syncStatus = 'local_only';
      if (this._webhookUrl && session) {
        const res = await this._postJson({
          action: 'record_spin',
          orderCode: session.orderCode,
          claimCode,
          submittedAtVN,
          buyer: {
            fullName: session.fullName,
            className: session.className,
            email: session.email
          },
          reward: {
            id: reward.id,
            label: reward.label,
            shortLabel: reward.shortLabel,
            tier: reward.tier,
            isPhysicalPrize: reward.isPhysicalPrize,
            grantsExtraSpin: reward.grantsExtraSpin
          }
        });

        if (res && res.ok === true) {
          syncStatus = 'synced';
        } else if (res && res.noCorsFallback) {
          syncStatus = 'sent_no_cors';
        } else {
          syncStatus = 'failed';
        }
      }

      return {
        reward,
        claimCode,
        remainingSpins: session ? session.remainingSpins : 0,
        orderCode: session ? session.orderCode : '',
        syncStatus
      };
    }

    async _postJson(payload) {
      if (!this._webhookUrl) return null;
      const body = JSON.stringify(payload);
      const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) : null;

      try {
        const response = await fetch(this._webhookUrl, {
          method: 'POST',
          mode: 'cors',
          redirect: 'follow',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body,
          signal: controller ? controller.signal : undefined
        });

        if (!response.ok) {
          return null;
        }
        const text = await response.text();
        return JSON.parse(text);
      } catch (err) {
        if (payload.action === 'record_spin' && (!err || err.name !== 'AbortError')) {
          try {
            await fetch(this._webhookUrl, {
              method: 'POST',
              mode: 'no-cors',
              headers: { 'Content-Type': 'text/plain;charset=utf-8' },
              body
            });
            return { ok: true, noCorsFallback: true };
          } catch (e) {
            return null;
          }
        }
        return null;
      } finally {
        if (timer) clearTimeout(timer);
      }
    }

    _findLocalOrder(orderCode) {
      try {
        const raw = localStorage.getItem('theplape_fundraiser_orders_v1');
        if (!raw) return null;
        const orders = JSON.parse(raw);
        if (!Array.isArray(orders)) return null;
        return orders.find((o) => String(o.orderCode || '').toUpperCase() === orderCode) || null;
      } catch (e) {
        return null;
      }
    }

    _isLocallyUsed(orderCode) {
      try {
        const raw = localStorage.getItem(USED_SPINS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        return Boolean(map[orderCode]);
      } catch (e) {
        return false;
      }
    }

    _markLocallyUsed(orderCode, rewardLabel, claimCode) {
      try {
        const raw = localStorage.getItem(USED_SPINS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        map[orderCode] = { rewardLabel, claimCode, at: new Date().toISOString() };
        localStorage.setItem(USED_SPINS_KEY, JSON.stringify(map));
      } catch (e) {
        // Bỏ qua nếu trình duyệt chặn storage
      }
    }
  }

  ns.Services.MinigameService = MinigameService;
})(window.ThePlape);
