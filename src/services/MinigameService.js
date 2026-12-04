/**
 * MinigameService.js
 * Xử lý logic chọn phần thưởng ngẫu nhiên có trọng số (Weighted Random Selection)
 * và lưu lịch sử quay thử của người chơi trong phiên.
 */
(function (ns) {
  class MinigameService {
    /**
     * @param {ThePlape.Models.MinigameReward[]} rewards
     */
    constructor(rewards = []) {
      this._rewards = rewards;
      this._history = [];
    }

    getRewards() {
      return [...this._rewards];
    }

    getHistory() {
      return [...this._history];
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

    recordResult(reward) {
      this._history.unshift({
        reward,
        spunAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
      });
      if (this._history.length > 8) {
        this._history.pop();
      }
    }
  }

  ns.Services.MinigameService = MinigameService;
})(window.ThePlape);

