# AI Zen — Hiểu AI để dùng AI đúng cách

Bảo tàng tương tác trong vườn đá. Vườn Ngày có 18 trạm về nền tảng và ứng dụng AI. Vườn Trăng có 21 trạm về mô hình, công cụ và tác động. Hai phần dùng chung một từ điển và có bài thi riêng. Túi đồ nghề nằm trong Vườn Trăng.

## Chạy và đóng gói

```sh
npm ci
npm run dev -- --port 5179   # tiếng Việt
npm run dev:en              # tiếng Anh, cổng 5180
npm run build               # dist/ tiếng Việt, dist/en/ tiếng Anh
npm run preview             # mở bản build
npm run preview:offline     # đóng gói hai file HTML tự chứa vào deliverables/current/
```

[HTML tiếng Việt](deliverables/current/AI-Zen.html) · [HTML tiếng Anh](deliverables/current/AI-Zen-English.html)

Ứng dụng dùng Vite, TypeScript, GSAP, Three.js và Matter.js. Tiến độ, giao diện, âm thanh và chuyển động lưu trong trình duyệt.

## Sửa đúng chỗ

- `src/content/` chứa nội dung tiếng Việt, dữ kiện và nguồn. File `*.en.json` là bản tiếng Anh. Vite tự chọn bản dịch tương ứng khi build.
- `src/stations/tNN/index.ts` khai báo cảnh tương tác của mỗi trạm. Mã trạm nội bộ chạy từ 1 đến 39. Trạm 19–39 hiển thị là II·01–II·21. Phần 3 (Vườn Bình Minh, `#/vuon-binh-minh`) dùng mã từ 40 và hiển thị là III·01…; đã dựng trạm 40–45 (III·01–06); trạm 46–60 còn hiện “Đang dựng” trên bản đồ.
- `src/ui/` chứa vườn, cổng vào trạm, khung cảnh, câu hỏi, trang Tóm lại và minh họa. `src/extras/` chứa từ điển, bài thi và đồ nghề.
- Tài liệu để tiếp tục phát triển nằm ở [Cấu trúc và quy ước](docs/guides/PROJECT-STRUCTURE.md). Tham khảo thêm [Thành phần Phần 2](src/ui/part2/README.md) và [Công cụ kiểm thử](scripts/README.md).

## Kiểm thử

```sh
npm run check:content
npm run build
npm run qa
npm run qa -- --dist dist/en
```

`check:content` đối chiếu dữ kiện với mã định danh nguồn đã khai báo và cấu trúc VI/EN. Trước khi cập nhật dữ kiện thay đổi theo thời gian, mở nguồn gốc và kiểm lại mốc `asOf`. Chạy thử điều khiển bằng chuột, cảm ứng và bàn phím. Với chuyển động, dùng thêm `scripts/perf-walk.mjs`.

Lệnh `npm run deploy` xây dựng cả hai ngôn ngữ và phát hành lên nhánh `gh-pages`. Chỉ chạy khi có yêu cầu phát hành.
