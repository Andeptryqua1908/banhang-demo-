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
        'Những chiếc móc khóa được chúng mình thiết kể tỉ mỉ sẽ cùng bạn rong ruổi khắp mọi nẻo đường của cuộc đời.',
      imageUrl: 'assets/products/moc-khoa-mica.png', // VD sau này: 'assets/products/moc-khoa-mica.png'
      iconType: 'mica',
      // tag: 'Độc quyền CLB',
      featured: true
    }),
    new Product({
      id: 'charm-keychain',
      name: 'Móc khóa charm',
      price: 5000,
      category: 'single',
      shortDesc:
        'Mỗi chiếc charm dù bé nhỏ nhưng không kém phần xinh xắn sẽ cùng bạn nhen nhóm lên tình thương rực rỡ giữa cái tĩnh mịch mùa đông.',
      imageUrl: 'assets/products/moc-khoa-charm.png', // VD sau này: 'assets/products/moc-khoa-charm.png'
      iconType: 'charm',
      // tag: 'Xinh xắn'
    }),
    new Product({
      id: 'handmade-bracelet',
      name: 'Vòng tay handmade',
      price: 15000,
      category: 'single',
      shortDesc:
        'Từng chiếc vòng là minh chứng cho sự công phu và cũng như sợi dây kết nối đầy ấm áp của mỗi người.',
      imageUrl: 'assets/products/vong-tay-handmade.png', // VD sau này: 'assets/products/vong-tay-handmade.png'
      iconType: 'bracelet',
      // tag: 'Thủ công tỉ mỉ',
      featured: true
    }),
    new Product({
      id: 'scented-candle',
      name: 'Nến thơm',
      price: 20000,
      category: 'single',
      shortDesc:
        'Hương thơm quyện vào đất trời luôn khiến những ngày se lạnh trở nên nhẹ nhàng và dịu êm hơn bao giờ hết.',
      imageUrl: 'assets/products/nen-thom.png', // VD sau này: 'assets/products/nen-thom.png'
      iconType: 'candle',
      // tag: 'Ấm áp mùa đông',
      featured: true
    }),
    new Product({
      id: 'cream-puff',
      name: 'Bánh su kem',
      price: 15000,
      category: 'single',
      shortDesc:
        'Mỗi chiếc bánh đang gói ghém sự ngọt ngào, dịu dàng và ấm áp giữa cái lạnh mùa đông.',
      imageUrl: 'assets/products/banh-su-kem.png',
      iconType: 'gift',
      // tag: 'Ngọt ngào',
      featured: true
    }),

    // ================= COMBO GÂY QUỸ =================
    new ComboProduct({
      id: 'combo-1',
      name: 'Combo 1 · Ấm Áp',
      price: 50000,
      originalValue: 50000,
      shortDesc:
        'Một chút kết hợp đầy tinh tế như tìm về chút hơi ấm trong những ngày rét mướt.',
      items: ['1 Móc khóa mica', '1 Vòng tay handmade', '1 Nến thơm'],
      imageUrl: 'assets/products/combo-1.png',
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
        'Giao hòa cùng những điều nhỏ bé chính là lúc để cảm xúc nhè nhẹ thắm tình người dìu dặt lan tỏa.',
      items: ['3 Móc khóa charm', '1 Vòng tay handmade', '1 Nến thơm'],
      imageUrl: 'assets/products/combo-2.png',
      iconType: 'combo2',
      tag: 'Quà tặng bạn thân'
    }),
    new ComboProduct({
      id: 'combo-3',
      name: 'Combo 3 · Trọn Vẹn Yêu Thương',
      price: 100000,
      originalValue: 100000,
      shortDesc:
        'Sự cộng hưởng trọn vẹn mà sâu lắng này chính là cách chúng mình gieo mầm thiện lương trong tim mỗi người.',
      items: [
        '1 Móc khóa mica',
        '3 Móc khóa charm',
        '2 Vòng tay handmade',
        '2 Nến thơm'
      ],
      imageUrl: 'assets/products/combo-3.png',
      iconType: 'combo3',
      tag: 'Gói đặc biệt',
      featured: true
    })
  ];
})(window.ThePlape);

