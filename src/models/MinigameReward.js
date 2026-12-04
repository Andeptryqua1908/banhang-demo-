/**
 * MinigameReward.js
 * Lớp đại diện cho một ô phần thưởng / lời chúc trong Minigame "Vòng Quay May Mắn".
 * Hỗ trợ xác suất theo trọng số (weight) để BTC dễ dàng tùy chỉnh sau này.
 */
(function (ns) {
  class MinigameReward {
    constructor({
      id,
      label,
      shortLabel,
      description,
      weight = 1,
      color = '#8e0b0a',
      textColor = '#ffffff',
      stickerUrl = 'assets/stickers/5.png',
      tier = 'normal'
    }) {
      this.id = id;
      this.label = label;
      this.shortLabel = shortLabel || label;
      this.description = description;
      this.weight = Math.max(0, Number(weight));
      this.color = color;
      this.textColor = textColor;
      this.stickerUrl = stickerUrl;
      this.tier = tier; // 'jackpot' | 'special' | 'normal'
    }
  }

  ns.Models.MinigameReward = MinigameReward;
})(window.ThePlape);

