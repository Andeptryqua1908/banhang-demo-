/**
 * MinigameReward.js
 * Lớp đại diện cho một ô phần thưởng / lời chúc trong Minigame "Vòng Quay May Mắn".
 * Hỗ trợ xác suất theo trọng số (weight), phân biệt quà vật lý & ô tặng thêm lượt quay.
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
      tier = 'normal',
      isPhysicalPrize = null,
      grantsExtraSpin = null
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

      // Tự nhận diện ô tặng thêm lượt quay nếu không truyền tường minh
      const lowerText = `${this.id} ${this.shortLabel} ${this.label}`.toLowerCase();
      this.grantsExtraSpin =
        typeof grantsExtraSpin === 'boolean'
          ? grantsExtraSpin
          : lowerText.includes('thêm lượt') || lowerText.includes('them luot') || this.id === 'reward-wish-home';

      // Tự nhận diện quà vật lý (cần mã nhận quà GIFT-XXXX)
      this.isPhysicalPrize =
        typeof isPhysicalPrize === 'boolean'
          ? isPhysicalPrize
          : !this.grantsExtraSpin && (this.tier === 'jackpot' || this.tier === 'special');
    }
  }

  ns.Models.MinigameReward = MinigameReward;
})(window.ThePlape);
