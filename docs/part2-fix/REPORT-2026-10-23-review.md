# Part 2 · vòng tự review 23/10/2026 (sáng)

Đại ca giao: tự chơi, tự chấm thẩm mỹ, tự sửa những gì chưa logic, xấu hoặc khó hiểu, test tối đa 3 tiếng. Đây là vòng tự đánh giá, chưa chốt: **chưa deploy**.

## Cách làm
- Chụp lại toàn bộ 21 trạm Phần 2 trước khi sửa, ở 4 khung: desk tối / desk sáng 1440×900, phone sáng / phone tối 375×812, cộng bản EN (`docs/part2-shots/slides/review/`, `review-en/`, local, không commit).
- Bảy agent, mỗi agent một vườn, **chơi thật từng scene tới insight** bằng Playwright: chuột và kéo trên desk, chạm CDP trên phone, đường phím. Mỗi scene chạy ở 8 chế độ: desk-dark, phone-light, phone-dark, desk-light, EN, reduced motion, quality low, bàn phím.
- Mỗi slide chấm TM (thẩm mỹ), CB (cân bằng) và HD (hướng dẫn: người mới có biết làm gì và học được gì không), theo thang `docs/part2-audit/calibration.md`.
- Slide nào dưới 4 thì sửa, chụp lại, chấm lại; slide còn thấp thì làm thêm 2–4 vòng. Em soi ảnh trước/sau của các slide chính và bắt làm lại những chỗ còn sai cấu trúc (bậc đá 19-3 chồng như đĩa, phiến đá 33-4 như tấm thẻ, chữ 33-2 dính prompt).
- Bảng điểm và lỗi từng slide nằm ở `docs/part2-fix/review/g07.md` … `g13.md`. Ảnh sau sửa: `docs/part2-shots/slides/review-fix/`, gồm ảnh lúc mở cả 4 khung và ảnh lúc kết `-end`.

## Kết quả chính
**Lỗi chặn chơi tìm ra khi chơi thật** (ảnh tĩnh không thấy), đã sửa hết:
- 36-4: kẹt ngay bước 1, chạm tên lớp lại trúng lớp bên cạnh.
- 39-2: chạm bút lại mở thẻ đèn dầu; có bộ đáp án kẹt ở 2/3.
- 39-3 phone: không xong được bằng chạm.
- 39-4: kéo đá vào hốc bị từ chối (lỗi khung chung `steps.ts`).
- 37-3: chạm chấm son không trúng bó tre (lỗi khung chung `stage3d.ts`).
- 23-2: kéo đèn không ăn, rãnh vẽ ~100 px nhưng phải kéo ~400 px.
- 22-4: phím End kẹt, không ra insight.
- 24-1 phone: đèn đè cuộn giấy nên chạm không được.
- 24-5: thả sỏi vào hai đầu vòng đích bị từ chối.
- 35-3 phone: chạm chữ "Skill" không nhận.
- 28-3 phone: muốn cân bập bênh phải giữ ngón tay trong khoảng ~4 px.
- 38-3: kéo một cần thường không đổi gì, trông như hỏng.

**Thẩm mỹ / bố cục:**
- Desk: gần như mọi slide đạt TM và CB ≥ 4.
- Phone: đa số đạt ≥ 4, các chỗ còn 3–3,5 ghi ở dưới.
- Áp **một chấm son mỗi lúc** cho vườn 7–11 (câu hỏi 1 của báo cáo đêm qua). Luật tính cả vật màu son: kéo tỉa, ấn, dấu, chữ "nó"…
- Vẽ lại hoặc dựng lại: 19-3 bậc đá, 24-4, 29-4 (thêm bầu trời đường trăng), 31-2, 32-4, 32-5, 33-2 nóc nhà (katsuogi nằm trên nóc, hết chữ X lơ lửng), 33-4 bậc đá, 39-1 lá sen.
- Các "thanh có khấc" trông như thanh trượt (22-3, 22-4, 23-2, 23-4, 24-4, 35-5) đổi thành vật thật: khấc nêm, lỗ tròn trên ranma, dây buộc, đường trăng.

**Một khối chữ mỗi lúc:**
- Dọn lúc kết của 28-1, 28-5, 29-2, 29-3, 29-4, 30-1, 30-4, 32-1, 26-2, 19-2, 19-3, 21-2, 33-2, 33-4.
- Câu dự báo và câu phụ chuyển vào "Chi tiết & nguồn"; không fact có nguồn nào bị bỏ (vẫn **746 fact**).

**Chữ đè, chữ cắt:** sửa hàng chục chỗ trên phone và bản EN, ví dụ EN 26-5 "an abusing…" mất chữ "B", EN 30-4 chữ bẻ giữa từ "governmen|t".

## Khung chung em tự sửa (lợi cho mọi trạm)
| Chỗ | Sửa |
|---|---|
| `src/styles/ui.css` · prompt đè insight | Khi chân scene đã có insight mà bước sau gọi prompt, pill nhấc lên trên insight (lỗi "khung chung" của báo cáo đêm qua, 20-3, 25-2…). |
| `src/styles/ui.css` · ensō | Trên phone câu tóm tắt tràn qua nét vòng ở 5/8 trạm → cỡ chữ theo vòng (5,4 cqi), desk không đổi. Cũng có lợi cho Phần 1. |
| `src/ui/part2/quiz.ts` + `part2.css` · câu đố | Mặt nước hết là khung chữ nhật bo góc (mép mờ vào giấy). Chữ không chạm viền trăng hay tràn mép đá. Trên phone trăng không còn chui dưới câu hỏi, núi không đè chữ. Trên desk đá đọc từ trên xuống A → D. |
| `src/ui/part2/steps.ts` · lối đá từng bước | Thả vào hốc gần nhất còn trống (trước đây ô đích chồng nhau nên bị từ chối). |
| `src/ui/part2/stage3d.ts` | Chạm hụt một ngón tay vẫn trúng vật gần nhất (vòng ≥ 44 px). Hết cảnh báo `THREE.Color` alpha (màu hex có alpha). |
| `src/ui/part2/tide.ts` | Trăng tới "Hôm nay" thì thẻ dự báo nhường chỗ cho insight, câu dự báo vào "Chi tiết". |
| `src/ui/part2/marks.css` | Dấu ◇ (lời của chính công ty) đổi sang mực ấm, không còn là chấm son thứ hai. Hình ◇ vẫn mang nghĩa. |
| `src/ui/map.ts` + `site*.json` | Bản đồ Vườn Trăng ghi "Dữ liệu đến 15/10/2026" (trước ghi nhầm mốc 12/10 của Phần 1). |
| `src/styles/base.css` | Bỏ viền đỏ quanh tiêu đề "Túi đồ nghề" lúc mở trang (tiêu đề nhận focus cho trình đọc màn hình, không phải nút). |
| `scripts/part2-shots.mjs` | Thêm `--swap` để chụp desk-light / phone-dark. |

## Em đã tự quyết thay Đại ca (đổi lại được)
1. Một chấm son mỗi lúc cho cả vườn 7–11, tính cả vật màu son.
2. 31-2 **vẽ lại** chứ không gộp vào 31-1. 26-3 + 26-4 vẫn chưa gộp: vẫn ≥ 4, chưa đụng.
3. 35-3 bỏ sợi chỉ đỏ "về tay người xem". 35-4 chạm thẳng vào thuyền giấy (bỏ mảnh "Thả thuyền"). 35-5 cung trăng thành đường trăng trơn, không khấc.
4. Chữ khắc trên vật (30-3, 30-4, 29-3, caption mốc 19-2, 20-1, 21-1) được coi là một phần tranh, nên vẫn hiện cùng insight.
5. 28-5, 29-2, 29-4, 30-1: lời cuối của cảnh đứng 2,8 s rồi insight mới hiện. Chạm hoặc bấm phím thì hiện ngay; reduced motion hiện ngay.
6. 26-2 giữ nhãn nhỏ "Minh hoạ" ngay dưới lời cò; phần giải thích đầy đủ trong Chi tiết.
7. Gameplay đổi nhẹ:
   - 31-3: một chạm là đọc được một dòng (xoa vẫn được);
   - 27-1: con mắt nghiêng về mặt gần chuột;
   - 26-2: chạm trong lúc giọt rơi được xếp hàng, không mất;
   - 38-3: sau lần kéo đầu có nhắc "kéo thêm cần khác".

## Còn dưới 4 / chưa làm (để Đại ca xem)
- **Phone còn dải trống ~56 px trên prompt** ở nhiều cảnh, ví dụ t23. Khung chung (`stableHeight`) cố ý giữ sẵn chỗ cho insight để tranh không đổi kích thước khi insight hiện. Muốn bỏ dải này thì insight phải đè lên tranh: cần Đại ca chọn.
- Phone CB 3,5:
  - 23-1, 23-2, 23-3, 23-4 (23-2, 23-4 desk cũng 3,5);
  - 26-5, 29-1, 31-1, 32-4, 33-2;
  - 34-3: đống đá do component chung `stepPath` xếp.
- Desk:
  - 31-2 TM 3,5: hai bên giếng còn tối, nên thêm vật kể chuyện trên bờ;
  - 31-5 CB 3,5; 33-3 CB 3,5;
  - 38-3 CB 3,5: nhiều nhãn cùng lúc.
- 24-4 phone: TM 3, CB 3,5. Bia hẹp nên chữ trên bia chỉ 1–2 chữ một dòng. Muốn lên 4 phải đổi cách xếp bia hoặc đưa câu đố ra khỏi bia.
- 29-3 phone: đá che nhãn "26/02/2026".
- 25-3 CB: nửa dưới tối là sương "không đáy" cố ý, em giữ.
- 27-1 phone HD 3,5: vẫn phải kéo để tìm góc nhìn ra mặt.
- Bài thi Vườn Trăng chạy hết 12 câu không lỗi. Hai điều cần biết:
  - chứng nhận vẫn trao khi chỉ đúng 3/12 — giống Phần 1, em giữ;
  - bố cục desk dồn nửa trên, minh hoạ từng câu còn sơ.

## Cần Đại ca quyết
1. Dải giữ chỗ cho insight trên phone (mục trên): giữ, hay cho insight đè tranh?
2. 38-3: cho mỗi cần đứng riêng cũng ra một khu vườn? Phải thêm vài câu mô tả vườn trong JSON, Đại ca duyệt chữ.
3. 38-4 phone: giới hạn 4 viên mỗi khay? Việc này đổi luật chơi.
4. 39-2: thay hàng thẻ gỗ ví dụ bằng một dòng chữ thường (giữ link)?
5. 24-4 phone: vẽ lại bia, hay đưa câu đố ra ngoài bia?
6. Thử tay các gameplay đã đổi:
   - vòng này: 31-3, 35-4, 27-1, 36-3;
   - đêm qua: 24-2, 24-3, 36-3, 39-3, 39-4.

## Kiểm tra
- `npx tsc --noEmit` sạch. `npm run build` (VI + EN) sạch. `node scripts/check-content.mjs`: 746 fact ok.
- Dò nhanh mọi scene Phần 2 (134 scene) ở phone tối + reduced motion + quality low, và ở EN desk sáng: 0 lỗi console, 0 tràn ngang.
- Perf-walk toàn Phần 2 (`docs/perf-data/part2-review-final.json`). Lệnh `--only c --stations 19-39 --passes 2`, giả lập phone CPU 4×, chạy trên máy thật lúc đã tắt hết agent:
  - **0/226** lần chuyển scene có frame > 50 ms; frame tệ nhất 50 ms; **0 long task**;
  - vào trạm: trung vị 28 ms, max 269 ms (t19 lượt 1, lần đầu tải code; trước là 274 ms);
  - heap sau t39: lượt 1 → 2 là 23,7 → 24,5 MB (+0,8 MB, trước +1,1); về bản đồ 23,7 MB;
  - WebGL ≤ 1, rAF 0 khi về bản đồ.
  - Không có hồi quy so với số đêm qua.

## Chưa kiểm
- Chạm bằng ngón tay thật trên máy thật: mới giả lập bằng CDP.
- iPad và điện thoại xoay ngang.
- Đọc lại câu chữ mới bằng mắt người. Câu chữ đổi ít, chỉ vài prompt (31-3, 33-4, 35-4, 38-1, 38-3, 38-4), VI + EN.
