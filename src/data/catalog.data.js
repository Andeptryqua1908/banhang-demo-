/**
 * catalog.data.js
 * Danh sách toàn bộ vật phẩm lẻ (Product) và combo gây quỹ (ComboProduct).
 *
 * HƯỚNG DẪN CẬP NHẬT ẢNH SẢN PHẨM KHI TEAM DESIGN HOÀN THÀNH:
 * 1. Đặt ảnh vào thư mục: assets/products/ (VD: moc-khoa-mica.png)
 * 2. Điền đường dẫn vào trường `imageUrl` tương ứng bên dưới.
 */
(function (ns) {
  const { Product, ComboProduct } = ns.Models;

  ns.Data.CatalogItems = [
    // ================= VẬT PHẨM LẺ =================
    new Product({
      id: 'mica-keychain',
      name: 'Móc khóa mica',
      price: 15000,
      category: 'single',
      shortDesc:
        'Móc khóa mica trong suốt in họa tiết Noel độc quyền từ ThePlape — nhỏ xinh, bền đẹp, treo balo hay chìa khóa đều tỏa sáng.',
      imageUrl: '', // VD sau này: 'assets/products/moc-khoa-mica.png'
      iconType: 'mica',
      tag: 'Độc quyền CLB',
      featured: true
    }),
    new Product({
      id: 'charm-keychain',
      name: 'Móc khóa charm',
      price: 5000,
      category: 'single',
      shortDesc:
        'Charm treo mini lung linh mang sắc màu lễ hội, giá cực yêu thương để bạn sưu tầm hoặc tặng hội bạn thân.',
      imageUrl: '', // VD sau này: 'assets/products/moc-khoa-charm.png'
      iconType: 'charm',
      tag: 'Xinh xắn'
    }),
    new Product({
      id: 'handmade-bracelet',
      name: 'Vòng tay handmade',
      price: 15000,
      category: 'single',
      shortDesc:
        'Từng hạt vòng được thành viên ThePlape tỉ mỉ xâu chuỗi bằng cả tấm lòng, lưu giữ sợi dây kết nối mùa đông ấm áp.',
      imageUrl: '', // VD sau này: 'assets/products/vong-tay-handmade.png'
      iconType: 'bracelet',
      tag: 'Thủ công tỉ mỉ',
      featured: true
    }),
    new Product({
      id: 'scented-candle',
      name: 'Nến thơm',
      price: 20000,
      category: 'single',
      shortDesc:
        'Hương thơm dịu êm cho những tối cuối năm se lạnh — thắp lên một ngọn nến, gửi đi một phần hơi ấm cho cộng đồng.',
      imageUrl: '', // VD sau này: 'assets/products/nen-thom.png'
      iconType: 'candle',
      tag: 'Ấm áp mùa đông',
      featured: true
    }),

    // ================= COMBO GÂY QUỸ =================
    new ComboProduct({
      id: 'combo-1',
      name: 'Combo 1 · Ấm Áp',
      price: 50000,
      originalValue: 50000,
      shortDesc:
        'Bộ quà tặng trọn vẹn sắc hương Giáng sinh, lý tưởng để tự thưởng hoặc trao tặng người thương.',
      items: ['1 Móc khóa mica', '1 Vòng tay handmade', '1 Nến thơm'],
      imageUrl: '', // VD sau này: 'assets/products/combo-1.png'
      iconType: 'combo1',
      tag: 'Được chọn nhiều',
      featured: true
    }),
    new ComboProduct({
      id: 'combo-2',
      name: 'Combo 2 · Ngọt Ngào',
      price: 50000,
      originalValue: 50000,
      shortDesc:
        'Trọn bộ 3 charm xinh xắn đi kèm vòng tay handmade và nến thơm dịu dàng — chia sẻ niềm vui cùng nhóm bạn.',
      items: ['3 Móc khóa charm', '1 Vòng tay handmade', '1 Nến thơm'],
      imageUrl: '', // VD sau này: 'assets/products/combo-2.png'
      iconType: 'combo2',
      tag: 'Quà tặng bạn thân'
    }),
    new ComboProduct({
      id: 'combo-3',
      name: 'Combo 3 · Trọn Vẹn Yêu Thương',
      price: 100000,
      originalValue: 100000,
      shortDesc:
        'Phiên bản đầy đủ nhất của mùa gây quỹ — gấp đôi hơi ấm, gấp đôi yêu thương gửi tới những mảnh đời cần sẻ chia.',
      items: [
        '1 Móc khóa mica',
        '3 Móc khóa charm',
        '2 Vòng tay handmade',
        '2 Nến thơm'
      ],
      imageUrl: '', // VD sau này: 'assets/products/combo-3.png'
      iconType: 'combo3',
      tag: 'Gói đặc biệt',
      featured: true
    })
  ];
})(window.ThePlape);

