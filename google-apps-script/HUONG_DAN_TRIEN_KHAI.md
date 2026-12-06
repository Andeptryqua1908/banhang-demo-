# Hướng dẫn triển khai nhận đơn tự động về Google Sheets + Gmail (3 phút)

Mỗi khi học sinh bấm **“Xác nhận đặt hàng gây quỹ”** trên website, đơn hàng sẽ:
1. Tự động ghi thành 1 dòng mới vào **Google Sheets** của CLB (có sẵn cột **Trạng thái thanh toán** và ô tích **Đã giao hàng**).
2. Tự động gửi **Email thông báo ngay lập tức** về hộp thư BTC (`theplape@gmail.com`).
3. Tự động gửi **Email xác nhận đơn hàng** cho chính bạn học sinh vừa đặt.

---

## Bước 1: Tạo bảng Google Sheets (30 giây)
1. Đăng nhập Gmail của CLB (hoặc tài khoản Google của BTC) và mở [sheets.new](https://sheets.new).
2. Đặt tên file là: **`Đơn Hàng Gian Hàng Gây Quỹ - ThePlape`**.

## Bước 2: Dán code Google Apps Script (1 phút)
1. Trên thanh menu Google Sheets, bấm **Tiện ích mở rộng (Extensions)** → **Apps Script**.
2. Xóa toàn bộ dòng code mặc định (`function myFunction() {}`) trong khung soạn thảo.
3. Mở file `google-apps-script/Code.gs` trong dự án này, **copy toàn bộ** và dán vào khung Apps Script.
4. Kiểm tra phần `CONFIG` ở đầu file:
   - `BTC_NOTIFY_EMAILS`: để `'theplape@gmail.com'` (nếu muốn báo cho nhiều người cùng lúc thì ngăn bằng dấu phẩy, ví dụ: `'theplape@gmail.com, emailngan@gmail.com, emailthuy@gmail.com'`).
   - `SEND_BUYER_CONFIRMATION`: để `true` nếu muốn tự gửi email xác nhận cho người mua (hoặc `false` nếu chỉ muốn báo cho BTC).
5. Bấm biểu tượng đĩa mềm **Lưu (Ctrl + S)**.

## Bước 3: Chạy thử để cấp quyền Gmail & Sheets (30 giây)
1. Trên thanh công cụ Apps Script, ở ô chọn hàm (bên cạnh nút *Chạy / Run*), chọn hàm **`testSendSampleOrder`**.
2. Bấm **Chạy (Run)**.
3. Google sẽ hiện bảng yêu cầu cấp quyền:
   - Bấm **Xem lại quyền (Review permissions)** → chọn tài khoản Google của bạn.
   - Nếu thấy màn hình *"Google hasn't verified this app"*, bấm **Nâng cao (Advanced)** → bấm **Đi tới Dự án không có tiêu đề (không an toàn) / Go to ... (unsafe)** → bấm **Cho phép (Allow)**.
4. Quay lại tab Google Sheets: bạn sẽ thấy tab **`DonHang_ThePlape`** tự xuất hiện cùng 1 dòng đơn test, và Gmail cũng nhận ngay email thử! *(Bạn có thể xóa dòng đơn test này sau khi kiểm tra xong.)*

## Bước 4: Triển khai thành Web App & gắn link vào Website (1 phút)
1. Ở góc trên bên phải Apps Script, bấm nút xanh **Triển khai (Deploy)** → chọn **Tùy chọn triển khai mới (New deployment)**.
2. Bấm biểu tượng bánh răng ⚙ cạnh *"Chọn loại"* → chọn **Ứng dụng web (Web app)**.
3. Điền 3 mục sau **đúng chính xác**:
   - **Mô tả (Description)**: `Nhan don hang ThePlape v1`
   - **Thực thi dưới tên (Execute as)**: **`Tôi (Me)`**
   - **Người có quyền truy cập (Who has access)**: **`Bất kỳ ai (Anyone)`** *(rất quan trọng để học sinh không cần đăng nhập vẫn đặt được!)*
4. Bấm **Triển khai (Deploy)** → bấm **Sao chép (Copy)** đường link **URL ứng dụng web** (có dạng `https://script.google.com/macros/s/AKfycb.../exec`).
5. Mở file `src/data/site.data.js`, kéo xuống dòng `orderWebhookUrl` và dán đường link vừa copy vào:
   ```js
   orderWebhookUrl: 'https://script.google.com/macros/s/AKfycb.../exec'
   ```
6. Lưu file `site.data.js`, mở `index.html` đặt thử 1 đơn thật → nút sẽ xoay trạng thái **“Đang gửi đơn hàng tới Ban Tổ Chức...”**, hiện tick xanh xác nhận và đơn nhảy thẳng vào Google Sheets + Gmail!

---

## Cập nhật phiên bản mới (khi bật tính năng Minigame Vòng Quay May Mắn)
Vì bạn đã triển khai Apps Script trước đó rồi, để bật thêm tab **`TrungThuong_ThePlape`** và kiểm tra lượt quay theo mã đơn mà **không đổi URL**:
1. Copy toàn bộ nội dung mới của file `google-apps-script/Code.gs` dán đè vào Apps Script (nhớ giữ nguyên email của bạn ở `BTC_NOTIFY_EMAILS`).
2. Bấm **Lưu (Ctrl + S)**.
3. Bấm **Triển khai (Deploy)** → **Quản lý các lần triển khai (Manage deployments)** → bấm **biểu tượng bút chì ✎** → ở mục **Phiên bản (Version)** chọn **Phiên bản mới (New version)** → bấm **Triển khai (Deploy)**.
4. Xong! Đường link `orderWebhookUrl` trong `src/data/site.data.js` **giữ nguyên không cần đổi**.

