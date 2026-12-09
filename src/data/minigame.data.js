/**
 * minigame.data.js
 * Cấu hình các ô thưởng cho Minigame "Vòng Quay May Mắn ThePlape".
 * BTC có thể tự do thay đổi tên giải thưởng, lời chúc, màu sắc, sticker và trọng số (weight)
 * bất cứ lúc nào mà không cần sửa code logic.
 */
(function (ns) {
  const { MinigameReward } = ns.Models;

  ns.Data.MinigameRewards = [
    new MinigameReward({
      id: 'reward-candle',
      label: 'Quà 1',
      shortLabel: 'Quà 1',
      description: 'Quá đỉnh! Hãy mang mã nhận quà đến gian hàng để nhận phần quà số 1 từ ThePlape nhé.',
      weight: 8,
      color: '#5c0100',
      textColor: '#f8df9d',
      stickerUrl: 'assets/stickers/2.png',
      tier: 'jackpot'
    }),
    new MinigameReward({
      id: 'reward-sticker-pack',
      label: 'Quà 2',
      shortLabel: 'Quà 2',
      description: 'Tuyệt vời! Hãy mang mã nhận quà đến gian hàng để nhận phần quà số 2 từ ThePlape nhé.',
      weight: 22,
      color: '#a81c18',
      textColor: '#ffffff',
      stickerUrl: 'assets/stickers/1.png',
      tier: 'special'
    }),
    new MinigameReward({
      id: 'reward-charm',
      label: 'Quà 3',
      shortLabel: 'Quà 3',
      description: 'Thật may mắn! Hãy mang mã nhận quà đến gian hàng để nhận phần quà số 3 từ ThePlape nhé.',
      weight: 16,
      color: '#770201',
      textColor: '#ffffff',
      stickerUrl: 'assets/stickers/5.png',
      tier: 'special'
    }),
    new MinigameReward({
      id: 'reward-wish-water',
      label: 'Thiệp chúc “Nhớ uống nước đầy đủ”',
      shortLabel: 'Nhớ mặc áo ấm',
      description: 'Tuần lộc ThePlape nhắn bạn: mùa đông nhớ giữ ấm và uống đủ nước mỗi ngày nhé!',
      weight: 20,
      color: '#c93029',
      textColor: '#ffffff',
      stickerUrl: 'assets/stickers/3.png',
      tier: 'normal'
    }),
    new MinigameReward({
      id: 'reward-candy',
      label: 'Chúc bạn',
      shortLabel: 'Giáng sinh an lành!',
      description: 'Chúc bạn một mùa Noel bình an, rực rỡ điểm cao và luôn thật hạnh phúc!',
      weight: 18,
      color: '#630201',
      textColor: '#f8df9d',
      stickerUrl: 'assets/stickers/2.png',
      tier: 'normal'
    }),
    new MinigameReward({
      id: 'reward-wish-happy',
      label: 'Lời chúc “Hạnh phúc nhé!” + Hug tinh thần',
      shortLabel: 'Hạnh Phúc Nhé',
      description: 'Gửi bạn một cái ôm từ xa, mong rằng những ngày tới của bạn luôn dịu dàng và ngập tràn niềm vui.',
      weight: 20,
      color: '#9b1614',
      textColor: '#ffffff',
      stickerUrl: 'assets/stickers/5.png',
      tier: 'normal'
    }),
    new MinigameReward({
      id: 'reward-bracelet',
      label: 'Quà 4',
      shortLabel: 'Quà 4',
      description: 'Xuất sắc! Hãy mang mã nhận quà đến gian hàng để nhận phần quà số 4 từ ThePlape nhé.',
      weight: 10,
      color: '#4e0100',
      textColor: '#f8df9d',
      stickerUrl: 'assets/stickers/1.png',
      tier: 'jackpot'
    }),
    new MinigameReward({
      id: 'reward-wish-home',
      label: 'Thiệp “Về nhà cẩn thận” + Thêm lượt quay',
      shortLabel: 'Thêm Lượt Quay',
      description: 'Ếch xanh ThePlape gửi lời chúc bình an và tặng bạn thêm 01 lượt thử vận may ngay!',
      weight: 18,
      color: '#b82520',
      textColor: '#ffffff',
      stickerUrl: 'assets/stickers/4.png',
      tier: 'special'
    })
  ];
})(window.ThePlape);

