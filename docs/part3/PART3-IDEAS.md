# Phần 3 · Vườn Bình Minh — ý tưởng chi tiết

> Bản nháp ý tưởng, viết lại ngày 11/12/2026 theo góp ý sau trạm mẫu đầu tiên: nội dung quá nặng chữ kỹ thuật, người thường không hiểu và thấy chán; Phần 3 cần là một khu vườn riêng như *Ngày* và *Trăng*. Mọi dữ kiện về sản phẩm (tên model, giá, chế độ quyền, cú pháp cấu hình) chỉ nằm ở lớp **Cài thật** và cần `asOf`, `source` theo [Cấu trúc và quy ước](../guides/PROJECT-STRUCTURE.md). Dữ kiện đã đối chiếu ở [FACTS.md](FACTS.md).

Tài liệu chia hai lớp:
- **File này:** tên, nguyên tắc viết cho người thường, thế giới, khung trang, bản đồ, kỹ thuật, lộ trình.
- **Bảy file khu:** chi tiết từng trạm. [Khu 14](khu-14-mo-cong-vuon.md) đã viết lại theo nguyên tắc mới (trạm mẫu III·03). Khu 15–20 còn là bản cũ, sẽ viết lại theo cùng nguyên tắc sau khi trạm mẫu được duyệt.

## 0. Tóm tắt

| | Phần 1 · Vườn Ngày | Phần 2 · Vườn Trăng | **Phần 3 · Vườn Bình Minh** |
|---|---|---|---|
| Câu hỏi | AI là gì? | AI chạy thế nào, tin nào đáng tin? | **Nhờ AI làm việc thật mỗi ngày thế nào cho đúng, đỡ tốn, an toàn?** |
| Vai người xem | Khách tham quan | Người học | **Chủ nhà** nhờ một người thợ giỏi đến làm giúp |
| Ánh sáng | Ngày | Đêm trăng | **Từ tờ mờ đến sáng rõ**: đi hết phần, trời sáng hẳn |
| Quy mô | 18 trạm | 21 trạm | 21 trạm (id 40–60, hiển thị III·01–III·21), 7 khu, mỗi trạm 6–8 trang |

Bộ ba đọc liền: **Ngày** để làm quen, **Trăng** để hiểu sâu, **Bình minh** để bắt tay vào việc. Phần 2 kết ở lúc mặt trời mọc. Phần 3 bắt đầu đúng lúc đó: một ngày mới, mang AI về làm việc thật.

Tên ngắn trên thanh trên cùng: **I · Ngày · II · Trăng · III · Bình minh**. Route: `#/vuon-binh-minh`.

## 1. Viết cho người thường

Góp ý của trạm mẫu đầu: lệnh, tên file, cú pháp cấu hình và bảng chọn làm trang nào cũng giống màn hình cài đặt. Người không làm IT không hiểu, và thấy chán. Từ nay mọi trạm Phần 3 theo năm luật:

1. **Chuyện đời trước, tên kỹ thuật sau.** Trang chính chỉ dùng việc quen thuộc: xếp ảnh, viết chú thích, trả lời email khách, đăng bài, trả tiền. Không lệnh, không tên file, không dấu ngoặc trên trang chính.
2. **Mỗi khái niệm là một vật trong vườn.** Người xem chạm vào vật, không chạm vào chữ: giỏ, chìa khóa, then cổng, hàng rào, cái chuông, tờ nội quy.
3. **Chơi trước, giải thích sau.** Mỗi trang có một trò nhỏ có hậu quả nhìn thấy được (ảnh rơi vỡ, gói hàng bật lại, người thợ đứng chờ). Không bảng radio, không nút "Xem kết quả" cho cả trang.
4. **Câu đọng lại nói bằng lời thường.** Ví dụ: "Lời cấm luôn thắng." thay cho "deny được xét trước allow".
5. **Tên thật nằm ở lớp "Cài thật", gấp lại sẵn.** Ai dùng Claude Code thì mở ra xem file và cú pháp; ai không dùng thì bỏ qua mà vẫn học trọn bài. Lớp này vẫn có `asOf` và nguồn.

Ví dụ viết lại một câu:

| Trước (quá IT) | Sau |
|---|---|
| Kéo `Bash(git push *)` vào rổ *ask* | Kéo thẻ "Đăng bài lên trang của tiệm" vào giỏ *Hỏi tôi trước* |
| Chọn `acceptEdits` cho việc sửa 40 file caption | Chọn mức "Tự sửa đồ, việc khác thì hỏi" cho việc sửa chính tả 40 mô tả sản phẩm |
| Sandbox giới hạn ghi và mạng | Hàng rào giữ mọi thứ người thợ làm ở trong vườn, kể cả khi người thợ bị lừa |

## 2. Ý tưởng lớn

- **Insight:** Người mới nhờ AI làm việc hay rơi vào một trong hai cực: bắt nó hỏi từng việc rồi bấm Đồng ý theo quán tính, hoặc cho nó tự làm hết rồi mất đồ.
- **Product truth:** Mỗi lần làm việc, AI bắt đầu mà không nhớ lần trước. Nó làm tốt hay dở tùy chỗ làm và lời dặn bạn để sẵn.
- **Big Idea:** *Đừng cố dạy người thợ nhớ. Hãy sắp khu vườn để ai đến cũng làm đúng.*
- **Key message:** **AI không nhớ hôm qua. Khu vườn của bạn thì nhớ.**

## 3. Thế giới và nhân vật

- **Người thợ** là AI agent: tay nghề giỏi, làm nhanh, hiểu lời dặn theo nghĩa đen, sáng nào đến cũng như lần đầu. Áo nâu mực, đội nón lá, không vẽ rõ mặt. Có cử chỉ để người xem đọc được trạng thái: đứng chờ, đi, chạy, lắc đầu.
- **Chị Mai** là chủ một tiệm nhỏ bán xà phòng thủ công (*Sương Mai*, thương hiệu minh họa). Người xem đứng ở vị trí của chị: nhờ thợ xếp ảnh sản phẩm, viết chú thích, trả lời khách.
- **Khu vườn** là máy tính và công việc của chị Mai: mảnh vườn có rào là chỗ làm, cổng là quyền, sổ treo ở cổng là lời dặn.

| Trong vườn | Người xem hiểu là | Tên thật (chỉ ở lớp Cài thật) |
|---|---|---|
| Mảnh vườn có rào | Chỗ làm riêng cho một việc | Thư mục dự án |
| Sổ dặn việc treo ở cổng | Lời dặn người thợ đọc mỗi sáng | `CLAUDE.md` / `AGENTS.md` |
| Ba cái giỏ: *Cứ làm · Hỏi tôi trước · Đừng bao giờ* | Việc nào tự làm, việc nào phải hỏi, việc nào cấm | allow / ask / deny |
| Then cổng nhiều nấc | Mức tin tưởng | Chế độ quyền |
| Hàng rào tre | Giữ mọi việc trong vườn | Sandbox |
| Tờ nội quy | Giấy nhớ mang về | `settings.json` |
| Người thợ cả, thợ chính, thợ phụ | Thợ giỏi đắt, thợ vừa, thợ nhanh rẻ | Model lớn, vừa, nhỏ |
| Lửa bếp | Nghĩ kỹ hay nghĩ nhanh | Effort |
| Hũ gạo | Tiền và sức chứa mỗi lần làm | Token, ngữ cảnh |
| Kệ nghề | Những cách làm đã thành thói quen | Skill |
| Chuông gió tự kêu | Việc tự xảy ra khi cửa mở | Hook |
| Đất nặn tượng | Dựng mẫu 3D trước khi nhờ AI vẽ | Blender |

## 4. Khung trang

Mỗi trạm 6–8 trang, khung tự thêm *Câu hỏi nhỏ* và *Tóm lại*. Trạm nào cũng có ít nhất: Chuyện mở, Thử tay, Tình huống, Mang về.

| Loại trang | Người xem làm gì |
|---|---|
| **Chuyện mở** | Một trò nhỏ, thấy vấn đề bằng chính tay mình |
| **Bên trong** | Bấm cho người thợ làm, xem chuyện gì diễn ra từng bước |
| **Thử tay** | Trò chính của trạm: kéo, xếp, vặn, thả |
| **Tình huống** | Ba chuyện đời thật, chọn cách xử lý, thấy kết quả theo *đúng việc · đỡ phiền · an toàn* |
| **Mang về** | Một tờ giấy dùng được ngay, viết bằng lời thường; lớp *Cài thật* gấp sẵn bên dưới |

Mẫu ghi từng trang trong file khu:

```
**Trang N · Loại trang — "Tên trang"** · nhắc: ≤ 6 chữ
- Tranh: bố cục, vật chạm được, cử chỉ người thợ, điểm son duy nhất
- Chơi: thao tác, nhịp, điều kiện xong
- Hậu quả: đúng thì thấy gì, sai thì thấy gì (sai không phạt, chỉ hướng lại)
- Đọng lại: một câu lời thường
- Cài thật (gấp sẵn): tên thật, cú pháp, nguồn
- Bàn phím / giảm chuyển động
```

## 5. Bản đồ Phần 3

Đi hết bảy khu, trời đi từ tờ mờ đến sáng rõ.

| Khu | Trời | Tên khu | Trạm | File |
|---|---|---|---|---|
| 14 | Tờ mờ | **Mở cổng vườn** | III·01 Chỗ làm cho người thợ · III·02 Sổ dặn việc · III·03 Cho thợ làm tới đâu? | [khu-14](khu-14-mo-cong-vuon.md) |
| 15 | Rạng đông | **Chọn thợ, nhóm lửa** | III·04 Chọn thợ cho việc · III·05 Lửa nhỏ, lửa lớn · III·06 Giao việc cho thợ mới | [khu-15](khu-15-chon-tho-nhom-lua.md) |
| 16 | Hửng sáng | **Kệ nghề** | III·07 Khi nào nên thành nghề · III·08 Nghề có dụng cụ · III·09 Giữ kệ nghề | [khu-16](khu-16-ke-nghe.md) |
| 17 | Mặt trời ló | **Tay nối dài** | III·10 Bậc thang dụng cụ · III·11 Cho thợ mượn tay · III·12 Thợ cầm Blender, Photoshop | [khu-17](khu-17-tay-noi-dai.md) |
| 18 | Nắng sớm | **Nặn trước, vẽ sau** | III·13 Vì sao chỉ nhờ AI vẽ dễ sai · III·14 Nặn mẫu trước, vẽ sau · III·15 Kiểm, ghép, giao | [khu-18](khu-18-nan-truoc-ve-sau.md) |
| 19 | Sương tan | **Hũ gạo** | III·16 Gạo đi đâu · III·17 Vá hũ gạo · III·18 Sổ chi tiêu | [khu-19](khu-19-hu-gao.md) |
| 20 | Sáng rõ | **Việc tự chạy** | III·19 Nối ống tre · III·20 Việc chạy đêm · III·21 Khi thợ làm hỏng | [khu-20](khu-20-canh-dem.md) |

**Giỏ mang về:** mỗi trạm để vào giỏ một tờ giấy viết bằng lời thường (tờ nội quy, sổ dặn việc mẫu, bảng chọn thợ, mẫu nhờ việc sáu dòng, checklist nặn trước vẽ sau, 12 thói quen đỡ tốn). Bản *Cài thật* của từng tờ (file, cú pháp) đi kèm ở lớp gấp. Trạm cuối cho tải cả giỏ.

## 6. Trang phụ (sau khi xong khu 14–16)

- **Xưởng Dựng Vườn** `#/dung-vuon`: làm nhanh tờ nội quy, sổ dặn việc, chỗ làm cho việc của mình; tải về một lần.
- **Bài thi Bình Minh** `#/bai-thi-binh-minh`: mười lăm tình huống trong một ngày của tiệm Sương Mai, chấm theo *đúng việc · đỡ phiền · an toàn*.
- **Đồ nghề, từ điển:** thêm thẻ và mục mới, viết lời thường trước, tên thật sau.

## 7. Dữ kiện

Chỉ lớp *Cài thật* và câu "Thêm" dùng dữ kiện sản phẩm. Mỗi mục cần `asOf` và `source`; đã đối chiếu ở [FACTS.md](FACTS.md). Lời khuyên là ý kiến biên tập (`kind: opinion`, `source: editorial`).

## 8. Ghi chú kỹ thuật

- **Một phần riêng:** `gardens.json` có phần 3 *Vườn Bình Minh*, route `#/vuon-binh-minh`. Thanh trên cùng có **III · Bình minh**. Trang chủ có lối vào thứ ba. Bản đồ vẽ trời rạng đông riêng (bảng màu sáng và tối). Cầu chuyển vườn có màn "trời hửng" riêng.
- **Khung trạm:** Phần 3 dùng lại khung trang và thành phần của Phần 2 (lời đọng lại, chấm nguồn, câu hỏi xáo đáp án), đổi bảng màu bằng `data-world="binh-minh"`. Ghi chú `shortcut:` ở `src/main.ts`.
- **Id:** trạm 40–60, `#/tram/99` vẫn để cho bản dev.
- **Hiệu năng:** minh họa bằng SVG/DOM, không WebGL; chuyển động chỉ dùng transform/opacity; có trạng thái tĩnh cho Giảm chuyển động. Đo bằng `perf-walk --stations 42`.

## 9. Lộ trình

1. **Duyệt trạm mẫu III·03** theo nguyên tắc mới (đang ở bước này).
2. Viết lại file khu 15–20 theo năm luật ở mục 1.
3. Khu 14 → 15–16 → 17–18 → 19–20.
4. Trang phụ, bài thi, đồ nghề, từ điển.
5. Kiểm cuối: `check:content`, build VI/EN, `qa`, `perf-walk`, bấm thử bằng chuột, cảm ứng, bàn phím.
