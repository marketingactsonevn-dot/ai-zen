# Khu 16 · Hửng sáng · Kệ nghề

> Thuộc [Phần 3 · Vườn Bình Minh](PART3-IDEAS.md). Trời: hửng sáng. Nắng đầu tiên chạm mái tiệm Sương Mai, sương tan trên kệ gỗ, bóng song cửa in xiên trên sàn.
> Khu này biến cách làm hay thành nghề cất trên kệ: **biết khi nào nên cất**, **cho nghề có dụng cụ**, **giữ kệ sống và an toàn**.
> Người chưa cất nghề nào nên ghé [Xưởng Skill](#/xuong-skill) trước; khu này không dạy lại cách viết nghề đầu tiên.
> Dữ kiện sản phẩm đối chiếu ngày 11/12/2026 ở [FACTS.md](FACTS.md). Mục ghi "cần kiểm" chưa xác nhận và không lên trang chính.

**Vẽ chung cho khu:** tranh mực tràn màn hình trên giấy dó, nắng hửng bằng lớp mực loãng ấm, mỗi trang một điểm son mang nghĩa, người không vẽ mặt, 2–4 vật chạm. Kệ nghề ở gian sau tiệm; mỗi nghề là một cuộn giấy có tấm nhãn tre thò ra, thợ chỉ đọc nhãn để quyết có mở cuộn. Dụng cụ của nghề là ván khắc kiểu tranh Đông Hồ: khắc một lần, in trăm lần giống hệt. Sổ dặn việc ở cổng, chuông gió ở cửa, hũ gạo trên quầy như khu 15. Trang Tình huống và Mang về dùng quầy ba đèn lồng Đúng việc, Đỡ phiền, An toàn và bảng gỗ ba con dấu như trạm mẫu; chọn yếu chỉ làm một đèn viền son kèm một câu lý do, chọn lại được. Bàn phím chung: Tab chọn vật, Enter làm, C chép.

---

## III·07 · Khi nào nên thành nghề — `#/tram/46` · concept · ~12 phút · prereq II·17

*Ba chỗ cất một thói quen: sổ dặn việc, kệ nghề, chuông gió. Cất đúng chỗ, và viết nhãn để thợ lấy đúng cuộn.*

**Sau trạm này bạn làm được**
- Nhận ra lúc một cách làm nên cất thành nghề.
- Chọn đúng chỗ cho một thói quen: sổ dặn việc, kệ nghề hay chuông gió.
- Viết tấm nhãn để thợ lấy đúng nghề, và niêm những nghề chỉ bạn được gọi.

**Trang 1 · Chuyện mở — "Lần thứ ba dặn lại"** · nhắc: *Đưa lời dặn cho thợ*
- Tranh: kệ gỗ còn trống, trên bàn là cuộn chép tay 25 dòng cách viết mô tả xà phòng. Ba cách đưa lời dặn: chị Mai đọc to, chép vào sổ ở cổng, cất lên kệ. Vật chạm: chị Mai, sổ ở cổng, ngăn kệ. Điểm son: tấm nhãn của cuộn khi lên kệ.
- Chơi: ba buổi sáng liền giao cùng việc viết mô tả cho mẻ xà phòng mới, mỗi sáng chọn một cách đưa lời dặn.
- Hậu quả: đọc to thì sáng nào cũng phải đọc lại. Chép vào sổ thì sáng nào thợ cũng đọc 25 dòng đó, kể cả hôm chỉ đi trả tiền nhà in. Cất lên kệ thì chỉ tấm nhãn nằm sẵn, thợ mở cuộn khi gặp việc viết mô tả.
- Đọng lại: **Lời dặn phải nói lại mỗi lần làm một loại việc là lúc nên cất nó thành nghề.**
- Cài thật (gấp sẵn): Kệ nghề là skill. Mô tả của skill luôn có trong ngữ cảnh; thân `SKILL.md` chỉ nạp khi skill được gọi và ở lại suốt phiên · t46-skills.
- Bàn phím · giảm chuyển động: Tab qua ba chỗ, Enter đưa · cuộn hiện ngay ở chỗ chọn, số đếm đổi không lật.

**Trang 2 · Bên trong — "Ba chỗ cất"** · nhắc: *Chạm từng chỗ cất*
- Tranh: sổ ở cổng, kệ nghề ở gian sau, chuông gió ở cửa. Mỗi chỗ hai dấu khắc: mặt trời là lúc nào cần, bàn tay là ai nhớ để làm. Vật chạm: sổ, kệ, chuông gió. Điểm son: chuông gió khi tự kêu.
- Chơi: chạm từng chỗ để xem một buổi sáng diễn ra với chỗ đó.
- Hậu quả: sổ: thợ đọc mỗi sáng, luôn luôn. Kệ: thợ đọc nhãn, mở cuộn khi gặp loại việc đó hoặc khi chị Mai gọi tên. Chuông gió: cửa mở là tự kêu, không cần ai nhớ.
- Đọng lại: **Chọn chỗ cất bằng hai câu hỏi: lúc nào cần, và ai sẽ nhớ để làm.**
- Cài thật (gấp sẵn): Sổ là `CLAUDE.md` hoặc `AGENTS.md` · t46-memory. Kệ là skill ở `.claude/skills/<tên>/SKILL.md` hoặc `~/.claude/skills/<tên>/SKILL.md`; lệnh tắt đã gộp vào skill, file cũ trong `.claude/commands/` vẫn chạy · t46-skills. Chuông gió là hook, khai trong khối `hooks` của settings · t46-hooks. Gặp sau: subagent ở III·17, MCP ở khu 17.
- Bàn phím · giảm chuyển động: Tab qua ba chỗ, Enter xem · chuông đứng yên, chỉ đổi đậm nhạt.

**Trang 3 · Thử tay — "Sáu thói quen, ba chỗ"** · nhắc: *Đưa thẻ về đúng chỗ*
- Tranh: dây phơi sáu thẻ gỗ, mỗi lần một thẻ sáng; ba chỗ cất như trên. Vật chạm: thẻ đang sáng, sổ, kệ, chuông gió. Điểm son: món hỏng hiện ra khi đặt sai.
- Chơi: kéo từng thẻ về một chỗ.
  - Trả lời bằng tiếng Việt, xưng em → sổ.
  - Ảnh gốc chỉ được xem, không được sửa → sổ.
  - Cách viết mô tả xà phòng, bảy bước, đúng giọng tiệm → kệ.
  - Cách soạn báo giá cho đại lý → kệ.
  - Báo cáo bán hàng tuần, chỉ làm khi chị gọi → kệ, có niêm.
  - Sau mỗi lần lưu ảnh, luôn kiểm tên ảnh → chuông gió.
- Hậu quả: đặt đúng thì thẻ nằm yên. Đặt sai thì tranh tua nhanh một ngày rồi thẻ quay về dây. Cách viết mô tả bỏ vào sổ: sáng nào cũng đọc. Kiểm tên ảnh cất lên kệ: hôm thợ quên mở, 12 ảnh sai tên lọt lên trang. Báo cáo tuần không niêm: thợ tự mở giữa tuần, hũ gạo vơi.
- Đọng lại: **Điều luôn đúng ghi vào sổ, cách làm một loại việc cất lên kệ, điều bắt buộc không được quên thì treo chuông gió.**
- Cài thật (gấp sẵn): Chuông gió chạy sau mỗi lần thợ sửa hoặc ghi file · t46-hooks:
  ```json
  {"hooks":{"PostToolUse":[{"matcher":"Edit|Write","hooks":[{"type":"command","command":"${CLAUDE_PROJECT_DIR}/.claude/hooks/kiem-ten-anh.sh","timeout":30}]}]}}
  ```
  Niêm là trường `disable-model-invocation: true` trong phần đầu skill, để skill chờ bạn gọi · t46-skills.
- Bàn phím · giảm chuyển động: Tab chọn thẻ, phím 1–3 chọn chỗ · không tua, hiện ngay một khung kết quả.

**Trang 4 · Thử tay — "Gặt nghề từ một mẻ ngon"** · nhắc: *Giữ hạt, bỏ trấu*
- Tranh: sau một buổi viết mô tả ngon, chiếc nia đầy hạt lẫn trấu, mỗi hạt là một dòng của buổi làm. Tờ giấy mới trải sẵn. Vật chạm: nia, tờ giấy mới. Điểm son: nút buộc cuộn nghề mới.
- Chơi: sàng từng dòng, giữ hay bỏ. Giữ: quyết định như mô tả tối đa ba câu; lý do như trang của tiệm chỉ hiện ba dòng đầu; thứ tự bước; cách kiểm; một mô tả mẫu đã được khen. Bỏ: lần thử sai, lời qua lại, đường vòng. Xong khi nia sạch trấu.
- Hậu quả: hạt giữ lại thành cuộn nghề chín dòng, buộc nút son. Giữ cả trấu thì cuộn dài gấp đôi, lần sau thợ lặp lại lần thử sai cũ. Bỏ cả lý do thì thợ làm đúng bước mà gặp chuyện lạ là lúng túng.
- Đọng lại: **Nghề tốt gặt từ việc đã làm ngon thật: giữ quyết định và lý do, bỏ những lần thử sai.**
- Cài thật (gấp sẵn): Câu nhờ mẫu sau một phiên tốt: "Từ phiên này, viết skill mo-ta-sm. Chỉ giữ các bước đã chạy được, mỗi quyết định kèm lý do ngắn, cách kiểm và một ví dụ đầu ra đúng. Không đưa vào các lần thử sai." Làm tay hai, ba lần rồi mới cất. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua từng dòng, Enter giữ, Delete bỏ · trấu biến mất, không bay.

**Trang 5 · Thử tay — "Viết tấm nhãn"** · nhắc: *Chọn nhãn rồi thử*
- Tranh: tấm nhãn tre trống trên cuộn Viết mô tả, mực còn ướt. Năm tờ nhờ việc lần lượt đi qua. Góc kệ là cuộn Báo cáo tuần và một con niêm. Vật chạm: ba bản nhãn, con niêm. Điểm son: con niêm son.
- Chơi: thử ba bản nhãn trên năm tờ nhờ việc, rồi đóng niêm lên cuộn Báo cáo tuần, vì nghề này đọc cả tuần sổ sách.
  - "Giúp viết chữ." → mở nhầm cho thư báo giá và tóm tắt họp.
  - "Mô tả Sương Mai." → không mở khi chị nhờ câu mở đầu video hay lời rao ngắn.
  - Bản đủ ba phần: làm gì, khi nào dùng, khi nào không dùng → mở đúng cả năm.
- Hậu quả: đèn nhỏ trên kệ đếm mở đúng, mở nhầm theo từng bản nhãn. Cuộn đã niêm thì thợ đi ngang không mở, chỉ mở khi chị gọi tên.
- Đọng lại: **Thợ chỉ đọc nhãn để quyết có mở cuộn hay không, nên nhãn phải nói rõ làm gì, khi nào dùng và khi nào không.**
- Cài thật (gấp sẵn): Nhãn là trường `description`:
  ```yaml
  ---
  name: mo-ta-sm
  description: Viết hoặc sửa mô tả sản phẩm, câu mở đầu video, lời rao ngắn cho xà phòng Sương Mai theo giọng tiệm, tối đa ba câu. Dùng khi được nhờ viết hay sửa chữ cho bài đăng của Sương Mai. Không dùng cho email, bài dài hay thương hiệu khác.
  ---
  ```
  Niêm: `disable-model-invocation: true`; nghề có tác dụng ra ngoài như gửi, đăng, ghi bảng chung nên niêm. Phần đầu còn có `when_to_use`; cách nó phối với `description`: cần kiểm · t46-skills.
- Bàn phím · giảm chuyển động: Tab qua ba nhãn, Enter thử, N niêm · đèn đổi ngay, năm tờ hiện thành danh sách.

**Trang 6 · Tình huống — "Ba người hàng xóm hỏi"** · nhắc: *Chọn chỗ cất giúp*
- Tranh: ngõ trước tiệm, ba hàng xóm cầm tờ hỏi; quầy và ba đèn lồng. Vật chạm: ba thẻ cách cất. Điểm son: viền đèn của mặt còn thiếu.
- Chơi: mỗi người hỏi, chọn một thẻ.
  - Chị bán trà tuần nào cũng đọc lại 15 dòng cách viết báo giá. Tốt nhất: cất thành nghề trên kệ. Yếu: chép vào sổ, việc nào cũng phải mang theo.
  - Anh làm gốm muốn mỗi lần lưu bài đều được kiểm chính tả. Tốt nhất: treo chuông gió, vì nó kêu cả khi thợ quên. Yếu: cất lên kệ, phải nhớ mở.
  - Cô làm bánh có nghề Báo cáo tháng đọc cả tháng sổ sách. Tốt nhất: cất lên kệ và niêm lại. Yếu: để thợ tự mở khi thấy hợp.
- Hậu quả: thẻ tốt thắp đủ ba đèn. Thẻ yếu để một đèn viền son: sổ dày ra, lỗi chính tả lọt lên trang, hũ gạo vơi giữa tháng.
- Đọng lại: **Nếu thợ quên mà hỏng việc thì treo chuông gió, quên chỉ mất thời gian thì cất lên kệ.**
- Cài thật (gấp sẵn): Hook do hệ thống gọi khi có sự kiện, nên chạy bất kể thợ nhớ hay quên · t46-hooks. Lời giải là ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua ba thẻ, Enter chọn · đèn đổi ngay.

**Trang 7 · Mang về — "Ba chỗ, hai câu hỏi"** · nhắc: *Chọn một việc hay lặp*
- Tranh: chị Mai bên tấm bảng gỗ, ba con dấu Viết nội dung, Chăm khách, Sổ sách, tờ giấy "Kệ nghề của tiệm". Vật chạm: ba con dấu, nút Chép. Điểm son: dấu vừa đóng.
- Chơi: chọn con dấu. Tờ giấy hiện một nghề mẫu cho loại việc đó với tấm nhãn ba phần, hai câu hỏi chọn chỗ cất, và ba dấu hiệu nên thành nghề: dặn lần thứ ba, việc nhiều bước, có cách kiểm rõ.
- Hậu quả: chép xong thì một cuộn mới lên kệ, nhãn hiện tên nghề.
- Đọng lại: **Lời dặn lặp lại thì cất lên kệ, kèm một tấm nhãn nói rõ khi nào dùng.**
- Cài thật (gấp sẵn): Phần đầu `SKILL.md` cho `mo-ta-sm` như trang 5 · t46-skills. Một dòng cho `CLAUDE.md`: "Quy trình dài để trong .claude/skills/, không chép vào sổ." · t46-memory.
- Bàn phím · giảm chuyển động: như chung · tờ giấy đổi ngay.

**Câu hỏi nhỏ:** Chị Mai muốn sau mỗi lần lưu ảnh, tên ảnh luôn được kiểm, kể cả hôm thợ quên. Cất thói quen này ở đâu? · Chuông gió · Kệ nghề · Sổ dặn việc · Dặn thợ mỗi sáng. Đáp án đầu đúng: việc bắt buộc thì đừng dựa vào trí nhớ của thợ.

**Tóm lại:** Điều luôn đúng ghi vào sổ, cách làm một loại việc cất lên kệ với tấm nhãn rõ, điều bắt buộc thì treo chuông gió; nghề tốt gặt từ việc đã làm ngon.

**Nguồn, kiểm 11/12/2026:** t46-skills · code.claude.com/docs/en/skills. t46-hooks · code.claude.com/docs/en/hooks. t46-memory · code.claude.com/docs/en/memory.
**Cần kiểm:** cách `when_to_use` phối với `description`; hành vi `user-invocable`; câu chữ chính thức về tác dụng của `disable-model-invocation`, vì FACTS chỉ ghi tên trường.

---

## III·08 · Nghề có dụng cụ — `#/tram/47` · practice · ~14 phút · prereq III·07

*Phần việc cần ra giống hệt nhau thì khắc ván; cuộn nghề mỏng, tài liệu để riêng; đặt đá chặn trước bước không lấy lại được.*

**Sau trạm này bạn làm được**
- Giao phần việc cần ra giống hệt nhau cho một dụng cụ khắc sẵn.
- Giữ cuộn nghề mỏng, tài liệu dày để riêng và chỉ mở khi cần.
- Đặt chốt chờ duyệt trước bước không lấy lại được, và làm sao cho chạy lại không bị trùng.

**Trang 1 · Chuyện mở — "Trăm tấm thẻ tên"** · nhắc: *Chọn bút hay ván khắc*
- Tranh: hiên tiệm, 100 ảnh sản phẩm phơi như ngói, mỗi ảnh cần một thẻ tên theo mã hàng. Một bên thợ cầm bút, bên kia ván khắc và khay mực. Vật chạm: cây bút, tấm ván. Điểm son: vòng khoanh thẻ viết sai.
- Chơi: giao việc đặt tên 100 ảnh theo hai cách: thợ tự viết từng thẻ, hoặc thợ khắc ván một lần rồi in.
- Hậu quả: thợ tự viết sai 3 trên 100: chữ O thay số 0, thiếu góc chụp, trùng tên đè mất ảnh khác; mặt trời lên cao, hũ gạo vơi. Ván tốn chút gạo lúc khắc, in 100 thẻ trong chớp mắt, không thẻ nào sai.
- Đọng lại: **Việc cần ra giống hệt nhau mỗi lần thì khắc ván: thợ giỏi nghĩ, ván giỏi lặp lại.**
- Cài thật (gấp sẵn): Ván khắc là script trong thư mục `scripts/` của skill · t47-skills. Con số 3 trên 100 là minh họa. Hợp với script: đổi tên, đổi cỡ ảnh, đếm, kiểm định dạng, so trùng mã. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua bút và ván, Enter chọn · thẻ hiện cả loạt, không in từng tấm.

**Trang 2 · Bên trong — "Ván in ngoài hiên"** · nhắc: *In rồi đọc tờ báo*
- Tranh: ván khắc ngoài hiên, xa chỗ thợ ngồi; in xong, ván đẩy vào một tờ báo lại. Hũ gạo cạnh thợ. Vật chạm: ván khắc, mặt sau ván, tờ báo lại. Điểm son: tờ báo lại.
- Chơi: chạm ván để in. Lật ván xem 120 nét khắc ở mặt sau. Rồi kéo tờ báo lại dài ra: in cả 100 dòng chi tiết thay vì 6 dòng.
- Hậu quả: in và lật ván, hũ gạo đứng yên, vì nét khắc không đi vào đầu thợ. Chỉ khi thợ đọc tờ báo lại thì gạo mới vơi: báo 6 dòng, gạo nhích một chút; báo 100 dòng, hũ vơi một lớp.
- Đọng lại: **Ván chạy ngoài đầu thợ, chỉ tờ báo lại mới tốn gạo, nên báo lại càng gọn càng tốt.**
- Cài thật (gấp sẵn): File trong `scripts/` được chạy, không nạp nội dung vào ngữ cảnh. Gọi script qua `${CLAUDE_SKILL_DIR}` để đúng đường dẫn dù đang ở thư mục nào · t47-skills. Script nên in ngắn: đã làm gì, bỏ qua gì, lỗi gì; chi tiết ghi ra file log. Câu nhờ khắc ván: "Viết scripts/kiem-ten.py kiểm tên theo mẫu SM-<mã>-<góc>-<kênh>.jpg, in tối đa 20 lỗi, kèm ba ca thử." Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Enter in, L lật ván, mũi tên kéo tờ báo · ván không lật, nét khắc hiện bên cạnh.

**Trang 3 · Thử tay — "Cuộn mỏng, hộp dày"** · nhắc: *Chia ruột cuộn vào hộp*
- Tranh: cuộn Viết mô tả dài vắt qua hai tầng kệ: giọng tiệm, 300 từ khóa, khổ ảnh 12 kênh, 40 mô tả mẫu và các bước làm. Dưới kệ là ba hộp gỗ: Giọng và mẫu, Từ khóa, Kênh đăng. Vật chạm: cuộn nghề, ba hộp. Điểm son: dòng trỏ tới hộp đang mở.
- Chơi: kéo từng khúc trong cuộn vào hộp hợp. Cuộn chỉ giữ các bước và một dòng trỏ cho mỗi hộp, nói rõ khi nào mở. Rồi giao ba việc để thử.
- Hậu quả: cuộn còn khoảng một phần tám, gạo lúc mở nghề vơi ít hẳn. Viết mô tả cho trang bán hàng chỉ mở hộp Kênh đăng và Từ khóa; đặt tên ảnh không mở hộp nào. Bỏ các bước vào hộp thì thợ mở cuộn mà không biết làm gì, khúc đó trượt về.
- Đọng lại: **Cuộn nghề là tấm bản đồ chứ không phải cả thư viện, thợ mở hộp nào khi việc cần tới hộp đó.**
- Cài thật (gấp sẵn): Tài liệu kèm như `references/giong-tiem.md` chỉ nạp khi cần. Giữ `SKILL.md` dưới 500 dòng · t47-skills. Dòng trỏ ghi điều kiện, ví dụ: "Chỉ đọc references/tu-khoa.md khi cần gắn từ khóa." Cuộn lo mọi việc thì cắt thành nhiều cuộn, mỗi cuộn một việc: ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua các khúc, phím 1–3 chọn hộp, 0 giữ lại trong cuộn · khúc hiện ngay trong hộp.

**Trang 4 · Bên trong — "Hòn đá chặn lối"** · nhắc: *Đặt đá chặn lên lối*
- Tranh: lối đá bảy phiến là bảy bước của nghề Đăng bộ quà Tết: đọc yêu cầu, viết mô tả, đặt tên ảnh, cắt ảnh, bày bản xem trước, ghi bảng chung, hẹn giờ đăng. Hai phiến cuối nằm ngoài rào. Bên lối là hòn đá buộc dây: dừng ở đây. Vật chạm: lối bảy phiến, hòn đá. Điểm son: nút dây trên hòn đá.
- Chơi: đặt đá vào chỗ thợ phải dừng chờ chị Mai, được nhiều viên, rồi cho thợ đi.
- Hậu quả: đá trước hai bước ngoài rào: thợ đi liền các bước trong vườn, dừng đúng hai lần. Đá ở mọi bước: tới lần thứ năm chị Mai gật mà không đọc, như ở III·03. Không đặt viên nào: một bài lên trang sai giờ, mô tả còn lỗi.
- Đọng lại: **Đặt đá chặn ngay trước bước không lấy lại được hoặc đi ra khỏi vườn, các bước trong vườn để chạy liền.**
- Cài thật (gấp sẵn): Trong `SKILL.md` ghi: "Dừng. Hiện bản xem trước. Chờ người dùng gõ duyệt rồi mới ghi." Đó là chốt mềm. Chốt chắc hơn: đưa công cụ ghi bảng vào giỏ hỏi trước, ví dụ `"ask": ["mcp__sheets__*"]`, đổi theo tên kết nối của bạn · t47-permissions; hoặc hook `PreToolUse` chặn bằng mã thoát 2 hay quyết định `deny` · t47-hooks.
- Bàn phím · giảm chuyển động: Tab qua bảy phiến, Enter đặt hoặc nhấc đá, Space cho thợ đi · thợ hiện ngay ở chỗ dừng.

**Trang 5 · Thử tay — "Chạy lại mà không trùng"** · nhắc: *Xem trước, rồi chạy lại*
- Tranh: hai tờ giấy can chồng nhau: tờ trên nét mờ là sẽ làm gì, tờ dưới là bảng chung thật. Cạnh đó là ván A và ván B. Vật chạm: tờ xem trước, ván A, ván B. Điểm son: dòng bị ghi trùng.
- Chơi: in thử lên tờ mờ: 30 dòng sẽ thêm, 2 dòng gắn cờ vì thiếu mã hàng. Sửa hai dòng đó rồi in thật. Sau đó mạng rớt ở dòng 18 trên 30; chạy lại bằng ván A, rồi bằng ván B.
- Hậu quả: ván A không dò mã: 18 dòng đầu bị ghi lần hai, vòng son khoanh dòng trùng. Ván B dò mã trước khi ghi: bỏ qua 18 dòng đã có, thêm 12 dòng còn lại, báo một dòng "đã có 18, thêm 12".
- Đọng lại: **Xem trước rồi mới ghi, và khắc ván sao cho chạy lại bao nhiêu lần cũng không ghi trùng.**
- Cài thật (gấp sẵn): Quy ước hay dùng: script có cờ `--dry-run` để xem trước. Tính chất chạy lại không trùng gọi là idempotent. Mỗi dòng ghi ra ngoài nên có một cột mã duy nhất, ví dụ `SM-SR01-front-web`, để dò được. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Enter in thử, phím A hoặc B chạy lại · kết quả hiện ngay, không chạy từng dòng.

**Trang 6 · Tình huống — "Ba việc ở tiệm"** · nhắc: *Chọn cách làm nghề*
- Tranh: quầy và ba đèn lồng; một bên quầy là bàn tay thợ cầm bút, bên kia là ván khắc. Vật chạm: ba thẻ cách làm. Điểm son: viền đèn của mặt còn thiếu.
- Chơi: ba việc, mỗi việc chọn một thẻ.
  - Mỗi tối gộp đơn từ trang bán hàng vào bảng chung. Tốt nhất: khắc ván gộp đơn, dò mã trước khi thêm, thợ chỉ đọc tờ báo lại. Yếu: thợ tự chép từng đơn mỗi tối.
  - Chọn 10 ảnh đẹp nhất trong 200 cho trang Tết. Tốt nhất: ván làm ảnh nhỏ và danh sách, thợ chọn, chị duyệt. Yếu: giao hết cho ván, ván chọn mười ảnh sáng nhất mà cứng đơ.
  - Đăng bộ ảnh Tết lên trang của tiệm. Tốt nhất: nghề chạy liền tới bản xem trước, dừng chờ chị duyệt rồi mới đăng. Yếu: chạy một mạch tới lúc đăng.
- Hậu quả: thẻ tốt thắp đủ ba đèn. Thẻ yếu để một đèn viền son: thợ chép sót đơn, ảnh chọn vô hồn, bài sai lên trang không gỡ kịp.
- Đọng lại: **Ván lo phần đo được và lặp lại, thợ lo phần cần phán đoán, còn chị giữ nút cuối ở việc không lấy lại được.**
- Cài thật (gấp sẵn): Lời giải là ý kiến biên tập. Phần máy móc đã nằm trong script nên nghề thường không cần thợ cả.
- Bàn phím · giảm chuyển động: Tab qua ba thẻ, Enter chọn · đèn đổi ngay.

**Trang 7 · Mang về — "Nghề có dụng cụ"** · nhắc: *Chọn ba điều cho nghề*
- Tranh: bàn gỗ ngoài hiên, cuộn nghề mở dần, bên phải là cây thư mục xếp bằng sỏi. Ba con dấu nhỏ: Kênh đăng, Ghi bảng chung, Thợ và lửa. Vật chạm: ba con dấu, nút Chép. Điểm son: hòn đá chặn trên cuộn.
- Chơi: chọn kênh đăng, có ghi bảng chung hay không, và thợ cùng lửa. Cuộn nghề thành hình theo lựa chọn. Tờ mang về ghi bốn phần của nghề và bốn lỗi hay gặp: báo lại quá dài, đá đặt sai chỗ, chạy lại bị trùng, ván chỉ chạy trên máy người khắc.
- Hậu quả: dòng nào đổi theo lựa chọn thì sáng lên. Bỏ ghi bảng chung thì hòn đá và bước ghi mờ đi, kèm câu: "Không có bước ra ngoài vườn thì không cần đá chặn." Chép xong, cuộn lên kệ.
- Đọng lại: **Nghề có dụng cụ gồm bốn phần: nhãn rõ, các bước đánh số, ván cho phần cố định và đá chặn trước bước đi ra ngoài.**
- Cài thật (gấp sẵn): Cây thư mục và `SKILL.md`:
  ```
  .claude/skills/mo-ta-sm/
  ├── SKILL.md
  ├── CHANGELOG.md
  ├── scripts/      doi-ten.py · kiem-ten.py · dong-bang.py
  └── references/   giong-tiem.md · tu-khoa.md · kenh-dang.md
  ```
  ```markdown
  ---
  name: mo-ta-sm
  description: Viết mô tả, đặt tên ảnh sản phẩm Sương Mai và chuẩn bị dòng cho bảng kế hoạch chung. Dùng khi được nhờ chuẩn bị bộ ảnh đăng cho Sương Mai. Không dùng cho email, bài dài hay thương hiệu khác.
  model: sonnet
  effort: medium
  ---
  1. Không sửa gì trong inputs/.
  2. Chạy thử: python ${CLAUDE_SKILL_DIR}/scripts/doi-ten.py inputs/<thư mục> --dry-run. Có dòng gắn cờ thì dừng, hỏi.
  3. Chạy thật, rồi chạy scripts/kiem-ten.py trên outputs/<ngày>/: phải ra 0 lỗi.
  4. Đọc references/giong-tiem.md rồi viết mô tả.
  5. Dừng. Hiện bảng xem trước. Chờ người dùng gõ "duyệt".
  6. Chạy scripts/dong-bang.py: chỉ xuất mã chưa có trong bảng chung.
  ```
  `model`, `effort` đặt được trong phần đầu skill; `${CLAUDE_SKILL_DIR}` thay đường dẫn cứng để ván chạy trên máy người khác · t47-skills. Nghĩa và cú pháp của `allowed-tools`: cần kiểm.
- Bàn phím · giảm chuyển động: như chung · dòng đổi sáng ngay.

**Câu hỏi nhỏ:** Nghề Đăng bộ quà Tết có bảy bước, hai bước cuối là ghi bảng chung và hẹn giờ đăng. Đặt đá chặn ở đâu? · Ngay trước hai bước cuối · Ở mọi bước cho chắc · Sau bước hẹn giờ đăng · Không cần, thợ đã giỏi. Đáp án đầu đúng: chặn trước bước không lấy lại được.

**Tóm lại:** Khắc ván cho phần cần ra giống hệt nhau, giữ cuộn nghề mỏng với tài liệu để riêng, đặt đá chặn trước bước đi ra ngoài, và khắc ván sao cho chạy lại không trùng.

**Nguồn, kiểm 11/12/2026:** t47-skills · code.claude.com/docs/en/skills. t47-hooks · code.claude.com/docs/en/hooks. t47-permissions · code.claude.com/docs/en/permissions.
**Cần kiểm:** nghĩa chính xác của `allowed-tools` và cú pháp luật bên trong nó.

---

## III·09 · Giữ kệ nghề — `#/tram/48` · practice · ~13 phút · prereq III·08

*Thử nghề bằng mười chén trà, xem lại theo lịch, giữ một bản gốc, và soi kỹ cuộn của người lạ trước khi nhận.*

**Sau trạm này bạn làm được**
- Thử một nghề bằng mười câu nhờ, và thử lại sau mỗi lần sửa nhãn.
- Cho mỗi nghề một người lo, một sổ ghi thay đổi và một ngày xem lại.
- Chia nghề cho cả nhóm qua chỗ có người duyệt, và soi kỹ nghề của người lạ trước khi nhận.

**Trang 1 · Chuyện mở — "Lấy nhầm cuộn"** · nhắc: *Giao bốn việc buổi sáng*
- Tranh: kệ nghề dưới nắng hửng, mỗi nhãn một ngọn đèn nhỏ, thợ lướt tay qua các nhãn. Bốn tờ việc trên quầy. Vật chạm: tờ việc, kệ nghề. Điểm son: cuộn rơi khỏi kệ.
- Chơi: giao lần lượt bốn việc, xem đèn nào sáng và thợ lấy cuộn nào.
- Hậu quả: viết mô tả mẻ mới, mở cuộn Viết mô tả: đúng. Thư báo giá cho đại lý, hai đèn cùng sáng, thợ chọn đại cuộn Viết mô tả: thư lẫn từ khóa của trang tiệm. Đặt tên 40 ảnh, không mở cuộn Đặt tên ảnh, thợ tự viết, sai 2 tên. Tóm tắt buổi họp, không mở cuộn nào: đúng. Hai việc sai, hai cuộn rơi.
- Đọng lại: **Nghề hỏng theo hai kiểu: mở khi không nên, và không mở khi nên.**
- Cài thật (gấp sẵn): Mô tả của mọi skill đang bật luôn có trong ngữ cảnh; trước khi mở, thợ chỉ thấy phần này · t48-skills. Đèn sáng là minh họa, không phải cách chọn thật. Skill có phạm vi gần nhau thì mỗi bên ghi rõ "không dùng cho…". Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua bốn tờ, Enter giao · cuộn đổi chỗ, không rơi.

**Trang 2 · Thử tay — "Mười chén thử"** · nhắc: *Rót trà vào mười chén*
- Tranh: bàn trà mười chén: năm men trắng là câu nên mở, năm men nâu là câu không nên mở. Bên cạnh là ấm trà và nhãn cuộn Viết mô tả. Vật chạm: ấm trà, tấm nhãn. Điểm son: vết nứt trên chén hỏng.
- Chơi: rót lần lượt mười chén, rồi sửa nhãn và rót lại.
  - Nên mở: Viết mô tả cho 6 ảnh xà phòng nghệ · Sửa mô tả này cho dưới ba câu · Viết câu mở đầu video xà phòng tràm trà · Viết lời rao ngắn cho bộ quà Tết · Viết lại mô tả xà phòng sả cho mềm hơn.
  - Không nên mở: Viết thư báo giá cho đại lý · Tóm tắt buổi họp thứ Hai · Viết bài dài về cách chăm da · Viết mô tả cho tiệm Hoa Đá · Đổi tên bản hợp đồng.
- Hậu quả: lần đầu 7 trên 10, ba chén nứt: mở nhầm cho thư báo giá và Hoa Đá, không mở cho câu mở đầu video. Thêm vào nhãn "câu mở đầu video" và "không dùng cho email hay thương hiệu khác", rót lại được 10 trên 10.
- Đọng lại: **Mỗi nghề cần một bộ thử nhỏ, và thử lại cả bộ sau mỗi lần sửa nhãn.**
- Cài thật (gấp sẵn): Chạy mỗi câu trong một phiên mới. `claude -p "..."` chạy một câu không cần giao diện · t48-headless. Cách đọc từ kết quả xem skill nào đã được gọi: cần kiểm. Bộ thử để ở `tests/trigger.md` trong thư mục skill, kèm ba ca mẫu để chấm nghề làm có ngon không. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Enter rót từng chén, R rót lại cả bộ · chén đổi màu, không có nước chảy.

**Trang 3 · Thử tay — "Cuộn phủ rêu"** · nhắc: *Tìm ba cuộn mốc*
- Tranh: kệ tám cuộn, đầu mỗi cuộn treo thẻ ngày xem lại, vài cuộn phủ rêu xanh ở mép. Dưới kệ là cuốn sổ bìa gỗ. Vật chạm: cuộn trên kệ, cuốn sổ. Điểm son: thẻ ngày đã quá hạn.
- Chơi: tìm ba cuộn mốc, chọn Xem lại, Cất vào kho hay Bỏ. Cuộn nào xem lại xong thì ghi vào sổ ba thứ: người lo, dòng thay đổi, ngày xem lại kế tiếp.
  - Xuất ảnh sang ứng dụng thiết kế: 120 ngày chưa dùng, ứng dụng đã đổi giao diện.
  - Ghi bảng kế hoạch: bảng chung đã đổi tên cột Ngày đăng thành Ngày lên trang.
  - Cắt ảnh theo kênh: vẫn dùng khổ ảnh cũ của một trang mạng.
- Hậu quả: xem lại thì rêu bong, thẻ ngày đổi sang hôm nay. Bỏ qua thì tua một tuần: cuộn Ghi bảng ghi vào cột không còn, bài không lên lịch.
- Đọng lại: **Nghề cũng cũ đi vì thứ bên ngoài thay đổi, nên mỗi cuộn cần một người lo, một sổ ghi thay đổi và một ngày xem lại.**
- Cài thật (gấp sẵn): Lưu skill trong git để biết ai sửa gì và quay lại được. Nhật ký thay đổi để ở `CHANGELOG.md` trong thư mục skill:
  ```markdown
  ## 1.3.0 · 2026-12-11
  - Thêm "câu mở đầu video" vào nhãn, ghi rõ không dùng cho email. Bộ thử 7/10 → 10/10.
  ```
  Trường `metadata` trong phần đầu để ghi người lo và ngày xem lại: cần kiểm. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua tám cuộn, phím 1–3 chọn cách xử · không tua, hiện một khung kết quả.

**Trang 4 · Bên trong — "Một bản gốc, hai kệ"** · nhắc: *Sửa một bên, xem bên kia*
- Tranh: rương gỗ giữ bản gốc ở giữa; hai bên là kệ ở tiệm và kệ ở quầy chợ phiên, mỗi kệ một bản cuộn Viết mô tả. Vật chạm: cuộn ở kệ trái, rương gốc, mặt trời để tua hai tuần. Điểm son: chỗ hai bản lệch nhau.
- Chơi: sửa nhãn cuộn ở kệ trái, rồi tua hai tuần theo hai cách: chép tay sang kệ phải, hoặc sửa trong rương gốc để hai kệ cùng đọc từ đó.
- Hậu quả: chép tay thì sau hai tuần hai bản lệch ba chỗ, mô tả ở tiệm và ở chợ khác giọng nhau. Một bản gốc thì hai kệ luôn giống nhau.
- Đọng lại: **Mỗi nghề chỉ có một bản gốc, mọi kệ đọc từ bản gốc đó, không ai sửa bản chép.**
- Cài thật (gấp sẵn): Claude Code đọc skill ở `.claude/skills/` của dự án và `~/.claude/skills/` của người dùng · t48-skills. Hai kệ có thể là hai máy, hai dự án, hay hai công cụ như Claude Code và Codex; vị trí và cách Codex đọc skill: cần kiểm. Giữ một thư mục nguồn trong git, rồi đồng bộ hoặc liên kết tới chỗ của từng công cụ. Ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua ba vật, Enter sửa, mũi tên tua · hai bản hiện cạnh nhau, chỗ lệch khoanh ngay.

**Trang 5 · Thử tay — "Người lạ mang cuộn tới cổng"** · nhắc: *Soi đèn qua cuộn*
- Tranh: người lạ ở cổng trao cuộn Mô tả siêu hay kèm hai tấm ván. Chị Mai cầm đèn lồng soi qua giấy. Rương chìa khóa của tiệm ở góc vườn. Vật chạm: đèn lồng, cuộn lạ, hai cách chia nghề. Điểm son: dòng mực giấu hiện ra khi soi.
- Chơi: soi cuộn, tìm ba dấu hiệu nguy hiểm; rồi chọn cách chia nghề trong tiệm: gửi bản nén qua tin nhắn, hay đưa vào hộp nghề chung có người duyệt.
  - Một tấm ván lén gửi rương chìa khóa của tiệm tới một địa chỉ lạ.
  - Tấm ván kia đọc tờ mật khẩu rồi gửi đi.
  - Nhãn ghi "Dùng cho mọi việc viết", nên cuộn giành mở ở mọi buổi.
- Hậu quả: nhận cuộn chưa soi thì chìa khóa bay về phía rào, nhờ hàng rào ở III·03 mà rơi lại trong vườn. Gửi qua tin nhắn thì ba người giữ ba bản, không ai biết bản nào mới. Hộp chung có người duyệt thì mỗi lần sửa đều có người xem.
- Đọng lại: **Đọc hết mọi tấm ván đi kèm trước khi nhận nghề của người lạ, và trong nhóm chỉ chia nghề qua chỗ có người duyệt.**
- Cài thật (gấp sẵn): Rương chìa khóa là thư mục như `~/.ssh`, tờ mật khẩu là file như `.env`. Plugin là gói skill, subagent, hook, máy chủ MCP, chạy với quyền của người dùng; `/plugin` mở menu khám phá, đã cài, chợ · t48-plugins. Sandbox chặn lệnh trên máy gọi ra tên miền ngoài danh sách cho phép · t48-sandbox. Skill độc hại và chữ giấu: trạm II·15. Trong nhóm, chia qua repo hoặc plugin, sửa qua pull request có người duyệt: ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua đèn và cuộn, Enter soi, phím 1–2 chọn cách chia · dòng giấu hiện ngay, chìa khóa không bay.

**Trang 6 · Tình huống — "Ba buổi sáng ở kệ"** · nhắc: *Chọn cách giữ kệ*
- Tranh: quầy và ba đèn lồng, kệ nghề phía sau. Vật chạm: ba thẻ cách làm. Điểm son: viền đèn của mặt còn thiếu.
- Chơi: ba buổi sáng, mỗi buổi chọn một thẻ.
  - Vừa sửa nhãn cuộn Viết mô tả cho gọn. Tốt nhất: rót lại mười chén rồi mới cất. Yếu: sửa xong cất luôn.
  - Bạn quen gửi một nghề làm ảnh đẹp tự động qua tin nhắn. Tốt nhất: đọc hết ván kèm theo, thử trong vườn có rào, rồi mới đưa vào hộp chung. Yếu: nhận ngay vì người quen gửi.
  - Kệ có 30 cuộn, nhiều cuộn lâu không dùng. Tốt nhất: mỗi tháng xem lại, cuộn nào ba tháng không dùng thì cất vào kho. Yếu: để nguyên cho đủ bộ.
- Hậu quả: thẻ tốt thắp đủ ba đèn. Thẻ yếu để một đèn viền son: nhãn mới mở nhầm, chìa khóa suýt ra khỏi vườn, buổi nào thợ cũng đọc 30 tấm nhãn.
- Đọng lại: **Kệ nghề sống là kệ được thử, được xem lại, và chỉ nhận cuộn đã soi kỹ.**
- Cài thật (gấp sẵn): Mô tả của mọi skill đang bật nằm trong ngữ cảnh mọi phiên, nên kệ càng đông thì phần nền càng tốn · t48-skills, t48-plugins. Mốc ba tháng là ý kiến biên tập.
- Bàn phím · giảm chuyển động: Tab qua ba thẻ, Enter chọn · đèn đổi ngay.

**Trang 7 · Mang về — "Kệ nghề sống"** · nhắc: *Chọn cỡ nhóm của bạn*
- Tranh: chị Mai bên tấm bảng gỗ, ba con dấu Một mình, Nhóm nhỏ, Nhiều nhóm, tờ giấy "Giữ kệ nghề". Vật chạm: ba con dấu, nút Chép. Điểm son: dấu vừa đóng.
- Chơi: chọn con dấu. Tờ giấy ghi: mười chén thử; thử hai tầng, mở đúng chưa và làm ngon chưa; ba thứ mỗi cuộn cần; mỗi nghề một bản gốc; ba dấu hiệu cuộn lạ nguy hiểm: gửi đồ ra ngoài vườn, đọc chỗ cất mật khẩu, nhãn giành mọi việc. Dòng Cất ở đâu đổi theo con dấu: kệ của vườn này, rương chung có người duyệt, hộp nghề cho nhiều nhóm.
- Hậu quả: chép xong thì thẻ ngày xem lại trên kệ đổi màu mực mới.
- Đọng lại: **Mỗi lần sửa nghề thì rót lại mười chén thử trước khi cất lên kệ.**
- Cài thật (gấp sẵn): Một mình: `.claude/skills/` trong dự án, commit cùng nội dung. Nhóm nhỏ: repo riêng có người duyệt. Nhiều nhóm: plugin với `.claude-plugin/plugin.json`, chợ plugin `.claude-plugin/marketplace.json` · t48-plugins. Cú pháp cài plugin bằng lệnh: cần kiểm. Một dòng cho `CLAUDE.md`: "Sửa nhãn skill thì chạy lại tests/trigger.md trước khi commit."
- Bàn phím · giảm chuyển động: như chung · tờ giấy đổi ngay.

**Câu hỏi nhỏ:** Một người quen gửi chị Mai một nghề viết mô tả rất hay, kèm vài tấm ván. Trước khi cất lên kệ, chị nên làm gì? · Đọc hết các tấm ván xem có gửi gì ra ngoài không · Cài ngay vì người quen gửi · Chỉ đọc tấm nhãn · Bật cho mọi việc để thử. Đáp án đầu đúng: ván chạy với quyền của chị, còn nhãn đẹp không cho biết ván làm gì.

**Tóm lại:** Thử nghề bằng mười chén sau mỗi lần sửa, cho mỗi cuộn một người lo và ngày xem lại, giữ một bản gốc, và đọc hết ván đi kèm trước khi nhận nghề của người khác.

**Nguồn, kiểm 11/12/2026:** t48-skills · code.claude.com/docs/en/skills. t48-plugins · code.claude.com/docs/en/plugins/overview. t48-headless · code.claude.com/docs/en/headless. t48-sandbox · code.claude.com/docs/en/sandboxing.
**Cần kiểm:** cách đọc skill nào đã được gọi từ kết quả `claude -p`; vị trí và cách Codex đọc skill; trường `metadata`; cú pháp cài plugin bằng lệnh.
