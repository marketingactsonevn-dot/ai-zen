# Kiểm thử và đóng gói AI Zen

Chạy từ thư mục gốc. Sau `npm ci`, cài browser kiểm thử nếu máy chưa có.

```sh
npx playwright install chromium webkit
npm run check:content
npm run build
npm run qa
npm run qa -- --dist dist/en
```

`audit-app.mjs` tự phục vụ thư mục build. Nó đi qua hai vườn, cảnh và câu hỏi của 39 trạm, rồi thử các trang phụ trên desktop và điện thoại giả lập. Thêm `--quick` nếu chỉ cần kiểm 13 trạm.

## Kiểm theo phần vừa sửa

Mở `npm run dev -- --port 5179` trong một cửa sổ terminal riêng.

| Phần | Lệnh |
|---|---|
| Điều hướng, bàn phím, cài đặt | `node scripts/audit-navigation.mjs` |
| Chạm, kéo và gợi ý trong Phần 2 | `node scripts/audit-part2-interactions.mjs` |
| Đáp án, lời giải và làm lại | `node scripts/audit-part2-quizzes.mjs` |
| Tranh, chữ và nút ở ba trang trong mỗi trạm | `node scripts/audit-station-prints.mjs --base http://127.0.0.1:5179/` |
| Vòng đời WebGL và chất lượng đồ họa | `node scripts/audit-core-runtime.mjs` |

Sau khi đóng gói HTML, `node scripts/audit-painted-scenes.mjs` kiểm ba cảnh tranh tương tác mới và thay đổi Giảm chuyển động trên Chromium và WebKit, cho cả VI/EN khi offline.

Với trang Vào trạm, Câu hỏi nhỏ và Tóm lại trên Safari mô phỏng, dùng `--engine webkit --profiles phone,compact,landscape,tablet` khi chạy `audit-station-prints.mjs`. Báo cáo đi vào `artifacts/qa/` hoặc vị trí chỉ định bằng `--out` hay biến `OUT` ở công cụ hỗ trợ.

## Chuyển động và bản HTML

```sh
node scripts/perf-walk.mjs --only c --stations 33-34 --passes 2
npm run preview:offline
```

`perf-walk.mjs` dùng bản build trong `dist/` và mặc định giả lập điện thoại Moto G Power. Thêm `--profile desktop` cho cấu hình máy tính. Chạy từng phép đo riêng và so sánh với cùng cấu hình.

`preview:offline` đóng gói bản độc lập tiếng Việt và tiếng Anh ở `deliverables/current/`. Đặt `PREVIEW_DIR` để chọn thư mục đầu ra. `deploy.sh` phát hành từ `dist/` lên `gh-pages` khi được yêu cầu.
