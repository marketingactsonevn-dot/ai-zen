# Cấu trúc và quy ước AI Zen

## Điểm vào

| Khi sửa | Mở trước |
|---|---|
| Điều hướng và giao diện chung | `src/main.ts`, `src/ui/topbar.ts`, `src/styles/` |
| Hai vườn và lối đi giữa các khu | `src/ui/map.ts`, `src/ui/garden-scenery.ts`, `src/content/gardens.json` |
| Chuyển cảnh và tương tác từng trạm | `src/ui/station.ts`, `src/stations/types.ts`, `src/stations/tNN/index.ts` |
| Vào trạm, Câu hỏi nhỏ, Tóm lại | `src/ui/chapter.ts`, `src/ui/quiz.ts`, `src/ui/lesson-page.ts`, `src/ui/lesson-pages.css` |
| Tranh của các trang trong trạm | `src/ui/station-print.ts`, `src/ui/station-ink.ts` và các hàm vẽ theo nhóm trạm |
| Chú giải, nguồn và gợi ý | `src/ui/fact.ts`, `src/ui/part2/popover.ts`, `src/ui/part2/guide.ts` |
| Từ điển, bài thi, đồ nghề | `src/extras/` và các JSON tương ứng trong `src/content/` |
| Xưởng Skill (`#/xuong-skill`, bàn `/1`–`/6`, kết `/7`) | `src/extras/xuong-skill/` (`index.ts` khung cửa–bàn–kết, `kit.ts` mảnh dùng chung, `b1`–`b6` mô phỏng từng bàn, `xuong-skill.css`), `src/ui/station-ink-skill.ts`, `src/content/xuong-skill(-packs).json`; `node scripts/check-zip.mts` kiểm `src/core/zip.ts` |
| Cài đặt và âm thanh | `src/core/prefs.ts`, `src/core/progress.ts`, `src/core/store.ts`, `src/core/sound.ts` |

`#/vuon` mở Vườn Ngày, `#/vuon-trang` mở Vườn Trăng. `#/tram/N` mở trang vào trạm, `#/tram/N/K` mở cảnh số K. Các trang phụ dùng `#/tu-dien`, `#/bai-thi`, `#/bai-thi-trang`, `#/do-nghe`, `#/xuong-skill` (bàn thợ `#/xuong-skill/1`–`/6`, phần kết `/7`) và `#/logos`. Route giống nhau ở hai ngôn ngữ. `#/tram/99` là nơi thử thành phần Phần 2 trong bản dev.

## Khi sửa trạm hoặc vườn

- Registry tự tải lười `src/stations/tNN/index.ts`. Khung tự nối Câu hỏi nhỏ và Tóm lại sau các cảnh do trạm khai báo. Ở cuối trạm có đường về đúng khu đang học.
- Giữ trình tự tranh, hành động rồi đến lời giải thích. Cho chạm trực tiếp vào vật thể, đồng thời giữ điều khiển bàn phím. Gợi ý chỉ rõ việc tiếp theo và phản hồi ngay khi thao tác. Kiểm nguồn, tooltip, lời giải và nút quay lại ở cả màn dọc lẫn ngang.
- Dùng tranh vẽ bằng Canvas hoặc SVG và dùng màu theo theme hiện có. Phân lớp gần, giữa và xa để tách chủ thể khỏi nền. Chừa khoảng thở cho chữ và dành màu son cho tín hiệu cần chú ý. Kiểm ở theme sáng, tối và màn có mật độ điểm ảnh cao.
- `station.ts` giữ một cảnh đang chạy. Khi bấm tiến/lùi nhanh, cảnh cũ chỉ dọn khi đã chốt đích. Kiểm route trước khi gắn trạm tải lười để thao tác Back giữ đúng trang người chơi vừa trở về.
- Giữ cài đặt **Giảm chuyển động** độc lập với chất lượng đồ họa. Tuỳ chọn này và lựa chọn hệ điều hành ảnh hưởng đến `prefs.reduced`. Chuyển chế độ ngay trong app phải giữ cảnh đang chơi. Auto-low giảm độ phân giải và hiệu ứng đang chạy, độ chi tiết hình học cập nhật từ cảnh tiếp theo.

## Hiệu năng và vòng đời

- Dùng `createLoop(host, fn)` cho vòng vẽ lặp và `createStage` cho WebGL. Dừng vòng lặp lúc không cần, gọi `dispose()` khi rời cảnh. Giữ hiệu ứng trang trí tĩnh khi giảm chuyển động.
- Trong callback từng frame, tránh đọc layout, đọc token CSS và cấp phát lại dữ liệu vẽ. Gom đọc kích thước trước khi ghi DOM. Đọc lại sau khi font sẵn sàng nếu kích thước phụ thuộc chữ.
- Chia công việc nặng bằng `sliced()`. Đăng ký huỷ timer, observer, rAF và tác vụ trì hoãn ngay khi tạo bằng `ctx.onCleanup`. Giữ tranh cũ trong lúc chuẩn bị vẽ lại để tránh chớp trắng.
- Ưu tiên transform và opacity khi chuyển cảnh. Giữ bộ lọc SVG trên phần tử con tĩnh. Ở chất lượng Nhẹ, tránh blur lớn, backdrop-filter và lớp animation luôn bật.
- Dùng `?perf=1` và `node scripts/perf-walk.mjs --only c --stations N-N --passes 2`. So lượt đầu với lượt lặp và kiểm tài nguyên được dọn khi rời cảnh. Chạy đo riêng để tránh nhiễu do nhiều browser. Phân biệt dữ liệu giả lập với kết quả trên máy thật.

## Khi sửa nội dung

- Sửa cả `*.json` và `*.en.json` tương ứng. Giữ ID trạm, ID thẻ, khóa dữ kiện và nhãn nguồn ổn định. Tiếng Anh rơi về tiếng Việt với file chưa dịch.
- `asOf` ghi mốc dữ kiện và `source` trỏ tới nguồn đã khai báo. `claimBy` ghi người hoặc tổ chức đưa tuyên bố. Chỉ thêm `verifiedBy` khi có xác nhận độc lập. Phân biệt dữ kiện, minh họa, ý kiến và dự đoán ngay trong dữ liệu.
- Dữ kiện theo thời gian nằm trong JSON nguồn của trạm và `news.json`. Thẻ mang về nằm ở `toolkit.json`. Cập nhật nguồn trước, chạy `npm run check:content` rồi kiểm chữ và chú giải trên app.
- Build có thể tạo lại từ `package-lock.json`. Giữ một checkout làm việc, để đầu ra kiểm thử dưới `artifacts/qa/`. Hãy ghi đường dẫn và ca kiểm mới thay vì kéo báo cáo cũ vào luồng đọc hiện hành.
