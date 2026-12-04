# Gian Hàng Gây Quỹ · ThePlape (CLB Sự Kiện Chuyên Lê Quý Đôn Gia Lai)

Website tĩnh viết bằng **HTML5 + CSS3 + JavaScript hướng đối tượng (OOP)**, mở chạy trực tiếp bằng cách nhấp đúp `index.html` hoặc deploy lên GitHub Pages / Netlify / Vercel mà không cần bước build.

## 1. Cấu trúc hướng đối tượng (OOP)

```text
├── index.html                      # Trang chính lắp ghép các phân khu và module JS
├── assets/
│   ├── images/                     # logo-clb.png, qr-payment.png (BIDV VietQR)
│   ├── stickers/                   # 1.png -> 5.png (bộ sticker ThePlape)
│   ├── products/                   # Nơi đặt ảnh vật phẩm & combo sau khi Design xong
│   └── organizers/                 # Nơi đặt ảnh chân dung 3 thành viên BTC
├── styles/
│   ├── variables.css               # Design tokens (#770201, #c93029, Crimson Pro, chữ trắng)
│   ├── base.css                    # Reset, nền đỏ trầm Noel, nút ĐẶT HÀNG, tuyết rơi
│   ├── layout.css                  # Header, Hero, Dải Sticker, Offline, Footer
│   └── components.css              # Timeline, Catalog, Cart Drawer, Order Form, Payment, Minigame, BTC
└── src/
    ├── core/                       # Namespace, EventBus (Observer), BaseComponent (Abstract)
    ├── models/                     # Product, ComboProduct (kế thừa Product), CartItem, BuyerInfo, Order, OrganizerMember, TimelineEvent, MinigameReward
    ├── data/                       # Tách rời dữ liệu cấu hình để sửa cực nhanh
    ├── services/                   # CatalogService, CartService, OrderService, MinigameService
    ├── effects/                    # SnowfallEffect (Canvas tuyết rơi Noel)
    ├── components/                 # Các UI Component kế thừa BaseComponent
    └── App.js                      # Composition Root khởi tạo toàn bộ hệ thống
```

## 2. Hướng dẫn cập nhật sau này (không cần chạm vào code logic)

1. **Thay ảnh vật phẩm & combo**:
   - Bỏ ảnh vào `assets/products/`.
   - Mở `src/data/catalog.data.js` và điền trường `imageUrl` (ví dụ: `'assets/products/moc-khoa-mica.png'`).
2. **Thay ảnh 3 thành viên Ban Tổ Chức**:
   - Bỏ ảnh vào `assets/organizers/`.
   - Mở `src/data/organizers.data.js` và điền trường `avatarUrl` cho từng thành viên.
3. **Thay đổi nội dung & tỉ lệ Minigame Vòng Quay May Mắn**:
   - Mở `src/data/minigame.data.js` và chỉnh `label`, `shortLabel`, `description`, `weight`, `stickerUrl`.
4. **Kết nối tự động lưu đơn hàng về Google Sheets**:
   - Tạo Google Apps Script Web App nhận `POST JSON`.
   - Dán URL vào trường `orderWebhookUrl` trong `src/data/site.data.js` (`OrderService` đã tích hợp sẵn logic gửi đơn).

