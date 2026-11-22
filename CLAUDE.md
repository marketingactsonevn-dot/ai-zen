# Làm việc với AI Zen

- Bắt đầu từ [README](README.md) và [Cấu trúc và quy ước](docs/guides/PROJECT-STRUCTURE.md). Đọc phần mã hiện hành liên quan đến yêu cầu.
- Giữ ID trạm, route và dữ liệu đã lưu. Mọi chữ nội dung hoặc nhãn mới cần bản VI/EN. Dữ kiện cần `asOf` và `source`.
- Minh họa vườn và tranh trạm vẽ bằng code. Giữ cảnh tràn màn hình, vùng chữ rõ trên mobile và thao tác dùng được với bàn phím.
- Dùng `createLoop`, `createStage` và `sliced` nếu cần xử lý theo frame, WebGL hoặc chia công việc nặng. Dọn listener, timer, observer và tài nguyên sau khi rời cảnh. Tôn trọng tuỳ chọn Giảm chuyển động.
- Chạy kiểm nội dung, build và QA theo README. Khi sửa cảnh hoặc điều hướng, bấm thử luồng dùng thật và đo lại phần chuyển động bị ảnh hưởng.
