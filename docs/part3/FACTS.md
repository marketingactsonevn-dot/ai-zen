# Phần 3 · Dữ kiện sản phẩm đã đối chiếu

> Đối chiếu ngày 11/12/2026 với tài liệu chính thức (code.claude.com, platform.claude.com). Khi đưa vào app, mỗi dòng cần `asOf` và `source` riêng, và phải mở lại trang gốc vào ngày viết nội dung vì các mục này đổi thường xuyên. Mục ghi **chưa xác nhận** thì không dùng dấu ●.

## Chế độ quyền — https://code.claude.com/docs/en/permission-modes
- `default` (hỏi trước hầu hết thao tác sửa file, lệnh shell, mạng), `acceptEdits` (tự sửa file và các lệnh file thông dụng như `mkdir`, `mv`, `cp` trong thư mục làm việc), `plan` (chỉ khám phá và đề xuất kế hoạch), `auto` (một bộ phân loại duyệt từng thao tác trước khi chạy), `dontAsk` (việc gì cần hỏi thì bị từ chối), `bypassPermissions` (bỏ qua hỏi quyền, dành cho container/máy ảo cô lập).
- Shift+Tab đổi vòng: `default` → `acceptEdits` → `plan` → (`bypassPermissions` nếu được bật) → `auto`. `dontAsk` chỉ đặt bằng cờ.
- Đặt: `claude --permission-mode plan` hoặc `"permissions": {"defaultMode": "acceptEdits"}`.
- `auto` và `bypassPermissions` đặt trong settings dự án hoặc cục bộ không có tác dụng. `auto` cần model và gói hỗ trợ.

## Luật quyền và settings — https://code.claude.com/docs/en/permissions · /settings
- Thứ tự xét: deny → ask → allow, luật khớp đầu tiên thắng. Deny ở bất kỳ tầng nào thắng allow ở mọi tầng. Allow không khoét được ngoại lệ trong deny.
- Bash theo tiền tố: `Bash(npm run test *)`, `Bash(git push *)` — khoảng trắng trước `*` có nghĩa. Dạng `Bash(npm test:*)` **chưa xác nhận** trong tài liệu hiện hành.
- Read/Edit theo cú pháp gitignore: `Read(./.env)`, `Read(./secrets/**)`, `Edit(src/**)`, `Edit(**/src/**)`. Đường dẫn tuyệt đối viết `//Users/...`; `~/` cho thư mục home; một dấu `/` đầu là tương đối với file settings.
- `WebFetch(domain:example.com)`; `domain:*.example.com` khớp tên miền con, không khớp tên miền gốc.
- MCP: `mcp__server__tool`, `mcp__server__*`.
- Thêm thư mục: `/add-dir`, `--add-dir`, `permissions.additionalDirectories` (chỉ cấp quyền truy cập file, không nạp cấu hình).
- Tầng settings, cao nhất trước: managed → dòng lệnh → `.claude/settings.local.json` → `.claude/settings.json` → `~/.claude/settings.json`. Danh sách như `permissions.allow` gộp lại giữa các file.

## Sandbox — https://code.claude.com/docs/en/sandboxing
- `/sandbox` mở bảng cấu hình. Mặc định tắt. Bật: `"sandbox": {"enabled": true}`.
- Chỉ áp cho lệnh shell và tiến trình con. Read, Edit, Write, WebFetch, MCP theo luật quyền.
- macOS (Seatbelt), Linux/WSL2 (bubblewrap). Windows gốc chưa có sandbox.
- Ghi: thư mục làm việc, thư mục tạm, đường dẫn thêm. Các đường dẫn nhạy cảm như `.claude/settings.json`, `.git/hooks` vẫn bị chặn.
- Đọc: rộng, trừ thư mục chứa khóa như `~/.ssh`, `~/.aws`.
- Mạng đi qua proxy, danh sách cho phép ban đầu trống: `sandbox.network.allowedDomains` (có thể dùng `*.npmjs.org`), `deniedDomains`.

## Sổ dặn việc (memory) — https://code.claude.com/docs/en/memory
- `~/.claude/CLAUDE.md` (cá nhân), `./CLAUDE.md` hoặc `./.claude/CLAUDE.md` (dự án, commit), `./CLAUDE.local.md` (riêng, thêm vào `.gitignore`).
- Lúc mở phiên nạp CLAUDE.md của thư mục hiện tại và các thư mục cha. CLAUDE.md ở thư mục con nạp khi agent đọc hoặc sửa file trong đó.
- Nhập: `@path/to/file`, tối đa bốn tầng, không xét trong khối code.
- `AGENTS.md` chỉ được đọc khi không có CLAUDE.md. Muốn dùng cả hai: CLAUDE.md nhập `@AGENTS.md`.
- `/init` soạn CLAUDE.md đầu tiên. `/memory` liệt kê các file và bật tắt tự ghi nhớ.
- Tự ghi nhớ (auto memory): bật mặc định, lưu ở `~/.claude/projects/<dự án>/memory/`, nạp 200 dòng hoặc 25KB đầu của `MEMORY.md`. Tắt qua `/memory` hoặc `"autoMemoryEnabled": false`.
- Phím tắt `#` **chưa xác nhận**.

## Skill — https://code.claude.com/docs/en/skills
- Vị trí: `~/.claude/skills/<tên>/SKILL.md`, `.claude/skills/<tên>/SKILL.md`, trong plugin (gọi `/plugin:skill`).
- Frontmatter (đều tùy chọn): `name`, `description`, `when_to_use`, `argument-hint`, `disable-model-invocation`, `user-invocable`, `allowed-tools`, `disallowed-tools`, `model`, `effort`, `context: fork`, `paths`, `hooks`…
- Mô tả luôn có trong ngữ cảnh. Thân SKILL.md chỉ nạp khi được gọi và ở lại suốt phiên. Sau khi tóm tắt ngữ cảnh, lần gọi gần nhất được gắn lại, tối đa 5.000 token mỗi skill.
- File kèm: tài liệu `.md` nạp khi cần; `scripts/` được chạy, không nạp nội dung. Dùng `${CLAUDE_SKILL_DIR}`. Giữ SKILL.md dưới 500 dòng.
- Lệnh tắt (slash command) đã gộp vào skill; `.claude/commands/*.md` vẫn chạy.

## Hook — https://code.claude.com/docs/en/hooks · /hooks-guide
- Sự kiện gồm `SessionStart`, `UserPromptSubmit`, `PreToolUse`, `PermissionRequest`, `PostToolUse`, `PostToolUseFailure`, `Notification`, `SubagentStart`, `SubagentStop`, `Stop`, `PreCompact`, `PostCompact`, `SessionEnd`…
- Cấu trúc: `hooks` → sự kiện → nhóm `matcher` → danh sách handler (`command`, `http`, `mcp_tool`, `prompt`, `agent`).
- Chặn: thoát mã 2 (stderr gửi lại cho agent) hoặc trả JSON `permissionDecision: "deny"`. Mã 2 ở PostToolUse không hoàn tác được thao tác đã chạy.
- Ví dụ: `{"hooks":{"PostToolUse":[{"matcher":"Edit|Write","hooks":[{"type":"command","command":"${CLAUDE_PROJECT_DIR}/.claude/hooks/format.sh","timeout":30}]}]}}`

## Subagent — https://code.claude.com/docs/en/sub-agents
- `.claude/agents/*.md` (dự án), `~/.claude/agents/*.md` (cá nhân). Frontmatter bắt buộc `name`, `description`; tùy chọn `tools`, `model` (`sonnet`, `opus`, `haiku`, `fable`, `inherit`), `permissionMode`, `effort`, `isolation: worktree`…
- Có sẵn: `Explore`, `Plan`, `general-purpose`.
- Mỗi subagent có ngữ cảnh riêng. Chỉ báo cáo cuối quay về phiên chính.

## MCP — https://code.claude.com/docs/en/mcp
- `claude mcp add --transport http <tên> <url>`; `claude mcp add --transport stdio <tên> -- <lệnh>`; `--scope local|project|user`.
- `local` (mặc định, riêng bạn trong dự án), `project` (`.mcp.json` ở gốc, dùng chung), `user` (mọi dự án).
- Tìm công cụ theo nhu cầu (tool search) bật mặc định: chỉ tên công cụ nằm trong ngữ cảnh cho tới khi dùng. Ngưỡng cụ thể **chưa xác nhận**.
- `/mcp`: trạng thái, đăng nhập, bật tắt.

## Model, effort, fast mode — https://code.claude.com/docs/en/model-config
- Bí danh: `opus` (Opus 5.5), `sonnet` (Sonnet 5.5), `haiku` (Haiku 5.5), `fable` (Fable 5.2), `opusplan` (Opus khi lập kế hoạch, Sonnet khi làm), `sonnet[1m]`, `opus[1m]`.
- `/model`, `--model`, `ANTHROPIC_MODEL`, khóa `model` trong settings.
- Effort: `low`, `medium`, `high`, `xhigh`, `max` (`max` không đặt được trong settings). `/effort`, `--effort`, `effortLevel`, `effort` trong frontmatter skill/subagent. Mặc định `medium`.
- Fast mode: `/fast`, đầu ra nhanh hơn tới khoảng 2,5 lần với giá cao hơn (trang fast mode chưa mở trực tiếp).

## Ngữ cảnh và phiên — https://code.claude.com/docs/en/checkpointing · /commands · /costs
- `/context` hiện lưới mức dùng ngữ cảnh. `/compact [trọng tâm]` tóm tắt ngay. Tự tóm tắt khi gần đầy; ngưỡng theo model **chưa xác nhận**.
- `/clear` mở hội thoại trống (phiên cũ vẫn có trong `/resume`).
- `/rewind` (hoặc Esc hai lần): khôi phục code và/hoặc hội thoại, tóm tắt từ một điểm. Điểm lưu tạo theo mỗi lượt hỏi, giữ 100 điểm gần nhất.
- Không hoàn tác được: tác dụng của lệnh shell lên file agent không sửa bằng công cụ của nó, việc làm ngoài Claude Code, thao tác từ xa (database, API, deploy).
- `/usage` (bí danh `/cost`): chi phí phiên ước theo giá niêm yết, thanh hạn mức gói, thống kê cache. `/status`: phiên bản, model, tài khoản, nguồn settings.
- `/resume`, `claude --continue`, `claude --resume <id>`.

## Giá API (USD / triệu token) — https://platform.claude.com/docs/en/about-claude/pricing
| Model | Vào | Ra | Đọc cache | Ngữ cảnh |
|---|---|---|---|---|
| Fable 5.2 | 8 | 40 | 0,20 | 1M |
| Opus 5.5 | 4 | 20 | 0,20 | 1M |
| Sonnet 5.5 | 2 | 10 | 0,10 | 1M |
| Haiku 5.5 | 0,10 (≤100K) / 0,50 | 0,50 / 2,50 | 0,01 | 1M |
- Ghi cache: 1,25× giá vào (sống 5 phút), 2× (sống 1 giờ). Batch API giảm 50%.
- Claude Code trên gói thuê bao mặc định xin cache 1 giờ cho hội thoại chính.

## Plugin — https://code.claude.com/docs/en/plugins/overview
- Gói skill, subagent, hook, máy chủ MCP. Manifest `.claude-plugin/plugin.json`. Chợ plugin: `.claude-plugin/marketplace.json`.
- `/plugin` mở menu (Khám phá, Đã cài, Chợ). Plugin chạy với quyền của người dùng. Plugin bật thì mô tả skill của nó vào mọi phiên.

## Song song và chạy nền — https://code.claude.com/docs/en/worktrees · /headless
- `claude --worktree <tên>`: tạo `.claude/worktrees/<tên>/`, nhánh `worktree-<tên>`. Thoát sạch thì worktree không đổi được xóa.
- `.worktreeinclude` chép file bị ignore (như `.env`) vào worktree mới.
- Chạy không giao diện: `claude -p "..."`, `--output-format json`, `--allowedTools`, `--permission-mode`.

## Theo lịch và từ xa — https://code.claude.com/docs/en/scheduled-tasks · /routines · /remote-control
- `/loop [khoảng] [việc]`: chỉ chạy khi phiên còn mở và rảnh, hết hạn sau 30 ngày.
- `/schedule`: việc theo lịch chạy trên cloud, máy có thể tắt, khoảng tối thiểu 1 giờ.
- Việc theo lịch trong app desktop chạy trên máy bạn, máy phải thức.
- Điều khiển từ xa: `claude remote-control` hoặc `/remote-control`. Cần gói trả phí và đăng nhập claude.ai. Tiến trình trên máy phải chạy; máy ngủ thì kết nối lại khi máy thức.

## Computer use — https://code.claude.com/docs/en/computer-use
- CLI: macOS 14+, phiên tương tác. Bật qua `/mcp`. Cần quyền Accessibility và Screen Recording.
- App desktop: macOS và Windows, bật trong Settings.
- Duyệt theo từng app, từng phiên. Một lúc chỉ một phiên giữ computer use.
- Nhóm quyền: trình duyệt và nền tảng giao dịch chỉ xem; terminal và IDE chỉ bấm; phần lớn app khác toàn quyền. Tên nhãn cụ thể cần kiểm ở trang app desktop.
- Dừng bằng Esc. Terminal không xuất hiện trong ảnh chụp.

## Chưa xác nhận
Phím tắt `#`; dạng luật `Bash(...:*)`; ngưỡng tool search; ngưỡng tự tóm tắt theo model; chi tiết trang fast mode; trang quyền app trong app desktop; cú pháp `/plugin install`.
