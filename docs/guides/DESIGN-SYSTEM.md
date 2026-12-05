# AI Zen — Final Design System (Part 1 Canonical Standard)

Design System chính thức của AI Zen được chuẩn hóa trực tiếp từ **Phần 1 (Vườn Ngày)** làm chuẩn gốc về sự tinh giản, sạch sẽ, độ tương phản và nhịp thở Washi — sau đó áp dụng thống nhất sang **Phần 2 (Vườn Trăng)** và mọi trang phụ (`#/vuon`, `#/vuon-trang`, `#/tu-dien`, `#/do-nghe`, `#/bai-thi`, `#/bai-thi-trang`).

## 1. Nguồn định nghĩa duy nhất (Single Source of Truth)

| File | Vai trò |
|---|---|
| `src/styles/tokens.css` | Toàn bộ color tokens (Light/Dark × Part 1/Garden 6/Part 2), radii, surface glass, typography scale, motion easing. Không được ghi đè lại palette Part 2 ở file khác. |
| `src/styles/base.css` | Reset, typography gốc (`--serif` cho giọng kể, `--sans` cho UI), focus ring `:focus-visible`, reduced-motion. |
| `src/styles/ui.css` | Primitives chuẩn Part 1: `.btn`, `.icon-btn`, `.seg`, `.range`, `.card`, `.tag`, `.src-btn`, `.topbar`, `.rail`, `.toast`. |
| `src/styles/design-system.css` | Lớp đồng bộ Final Design System: Washi glass surfaces, dialog/modal, popover nguồn, insight reader, toolkit controls, `quality=low` fallback. |

## 2. Hệ màu thống nhất (Part 1 → Part 2)

- **Phần 1 · Sáng (Washi bình minh)**: `--paper: #f3efe6`, `--paper-2: #ebe5d8`, `--card: #faf8f3`, `--ink: #1f1d1a`, `--ink-2: #4b4741`, `--ink-3: #7a746a`.
- **Phần 1 · Tối (Vườn đêm mực)**: `--paper: #0e1311`, `--paper-2: #151c19`, `--card: #18201c`, `--ink: #ebe6da`, `--ink-2: #bfb9ac`, `--ink-3: #8c877c`.
- **Phần 2 · Sáng (Washi sương trăng)**: `--paper: #eceae1`, `--paper-2: #e1e3dc`, `--card: #f8f6ef`, `--ink: #1d2633`, `--ink-2: #3c4857`, `--ink-3: #5b6673`.
- **Phần 2 · Tối (Đêm chàm ánh trăng)**: `--paper: #0c1524`, `--paper-2: #122036`, `--card: #172740`, `--ink: #f1ead8`, `--ink-2: #cdd4de`, `--ink-3: #96a4b8`.
- **Nhấn màu (Accent discipline)**:
  - `--moss`: trạng thái đã xem / đúng / hoàn thành.
  - `--vermilion`: tối đa **1 điểm ấn son** nổi bật cho mỗi khung hình (focus ring, chỉ mục cảnh hiện tại, chấm son gợi ý chạm).
  - Đường viền hairline thống nhất: `--line` (12% ink) và `--line-2` (22–24% ink).

## 3. Chữ và phân cấp thông tin (Typography)

- **Giọng kể, tiêu đề, câu chốt, lời trích**: `--serif` (`'Noto Serif'`), `font-weight: 300–500`, `text-wrap: balance` / `pretty`.
- **Điều khiển, nhãn nhỏ, nguồn, chỉ số**: `--sans` (`'Be Vietnam Pro'`), `font-weight: 400–500`, luôn dùng `font-variant-numeric: tabular-nums` cho số đếm, ngày tháng và tiến độ.
- **Thang chữ chuẩn** (`tokens.css`):
  - `--t-eyebrow`: `500 0.75rem/1.35 var(--sans)`
  - `--t-caption`: `400 0.82rem/1.45 var(--sans)`
  - `--t-ui`: `500 0.88rem/1.3 var(--sans)`
  - `--t-body`: `400 1rem/1.6 var(--serif)`
  - `--t-lead`: `400 clamp(1.04rem, 1.55vw, 1.2rem)/1.5 var(--serif)`

## 4. Bo góc, bề mặt và chiều sâu (Radii & Elevation)

- **Thang bo góc**: `--r-xs: 8px`, `--r-sm: 12px`, `--r-md: 16px`, `--r: 20px`, `--r-lg: 30px`, `--r-pill: 999px`.
- **Bề mặt Washi nổi trên tranh** (`--surface-glass`): `color-mix(in srgb, var(--card) 90%, transparent)` + `1px solid var(--line)` + `--shadow-1` + `backdrop-filter: blur(10px)`. Không dùng hộp đen cứng hay khung sắc góc đè lên nền sáng.
- **Thẻ nội dung / Modal / Popover**: dùng `--card`, viền `1px solid var(--line-2)`, bo `--r` hoặc `--r-sm`, đổ bóng `--shadow-2`, đường chỉ son 2px tinh tế ở cạnh trên.

## 5. Nút bấm, điều khiển & tiếp cận (Controls & A11y)

- **Nút chuẩn**: bo pill (`--r-pill`), chiều cao chạm tối thiểu `--hit: 44px` (chip nội cảnh tối thiểu `36px` trên desktop, `44px` trên touch).
- **Nhóm chọn (Segmented)**: nền `--paper-2` bo pill, nút đang chọn nổi bằng `--card` + `--shadow-1`.
- **Focus & Motion**: vòng focus `2px solid var(--vermilion)` với `outline-offset: 3px`. Ở `data-quality='low'` tắt mọi `backdrop-filter` và tăng độ đục nền lên `96–97%`; ở `prefers-reduced-motion: reduce` / `data-motion='reduced'` tắt mọi chuyển động lặp.
