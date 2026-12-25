# Phim Ngắn Giáng Sinh Kỷ Niệm 3D (Noel Particle Tree Cinema)

Trải nghiệm thiệp điện ảnh 3D Giáng Sinh chạy trên **Three.js WebGL + UnrealBloomPass + GSAP**, được thiết kế như một đoạn phim ngắn tự động trình chiếu chỉ với **1 chạm mở hộp quà duy nhất** ở đầu phim.

## Chế độ Người nhận & Quyền Quản trị (`/admin`)

- **Chế độ Người nhận (Mặc định tại `/` hoặc Link quà tặng `/?id=...`)**:
  - Toàn bộ công cụ chỉnh sửa, bật/tắt ảnh, bật/tắt lời chúc và hộp cài đặt đều **bị khóa và ẩn hoàn toàn**.
  - Người nhận chỉ thấy Hộp quà 3D phát sáng lấp lánh, chạm mở hộp quà để nghe *Last Christmas* và thưởng thức trọn bộ phim 3D đã được lưu sẵn trong `preset.json` / `gifts/*.json`.
- **Cách mở Chế độ Quản trị (`/admin`) để chỉnh sửa & tạo Link gửi người khác**:
  1. **Gõ trực tiếp `/admin` trên bàn phím** ngay khi đang mở trang web, HOẶC
  2. Truy cập đường dẫn **`http://localhost:5173/admin`**.
  - Trong chế độ `/admin`, bạn có thể thay đổi 6 bức ảnh kỷ niệm, lời chúc, bật/tắt tính năng, bấm **`💾 Lưu chốt mặc định`** (lưu cứng vào `preset.json`), bấm **`🔗 Lưu & Tạo link gửi người khác`** (tạo gói quà riêng trong `gifts/` và sao chép link sạch đã khóa chỉnh sửa), hoặc gõ `/lock` / bấm **`🔒 Khóa Admin`** để quay lại xem như người nhận.

## Cách chạy Local

- Nháy đúp file `chay-local.bat`, hoặc chạy lệnh:
  ```bash
  node server.js
  ```
- Mở trình duyệt tại địa chỉ: `http://localhost:5173` (hoặc `http://localhost:5173/admin` để chỉnh sửa).


đã deloy lên https://utgteams.vercel.app/ có thể vào xem thử làm link gửi bạn !!!!
