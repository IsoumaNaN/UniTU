# UniTU v2 — Nền tảng Học & Thực hành Đa Môn (ĐH Cần Thơ)

**UniTU v2** là phiên bản nâng cấp toàn diện từ cổng ôn thi tĩnh v1 sang kiến trúc SPA hiện đại (**Vite 8 + React 19 + TypeScript + Tailwind CSS v4**), chạy **100% client-side không cần backend**, deploy miễn phí trên **Cloudflare Pages** hoặc **GitHub Pages**, và giữ tương thích ngược 100% toàn bộ khóa `localStorage` của UniTU v1.

> **Lưu ý nhánh Git:** Bản tĩnh v1 nguyên vẹn (5 micro-site HTML/CSS/JS thuần) được lưu an toàn tại nhánh `main` (commit `92b5d67`).

---

## Điểm nổi bật của UniTU v2

- **Biên dịch & Chạy code C thật ngay trên trình duyệt (C Playground + Auto-Grader):**
  - Biên dịch C17 chuẩn bằng **`@yowasp/clang`** (LLVM/Clang 22 + LLD + `wasi-libc`) chạy trong Web Worker, lazy-load từ jsDelivr CDN (~23 MB nén, trình duyệt tự lưu cache sau lần đầu) để giữ gói deploy gọn nhẹ (`< 7 MiB` toàn bộ `dist/`, file lớn nhất `< 750 KiB`, không cần header `COOP/COEP`).
  - Thực thi binary `wasm32-wasi` bằng **`@bjorn3/browser_wasi_shim`** với **Virtual File System (`PreopenDirectory`)**: hỗ trợ đầy đủ `stdin`/`stdout`/`stderr`, `fopen("dt1.txt", "r")`, `freopen("dt1.txt", "r", stdin)`, `fopen("out.txt", "w")`, xem trực tiếp file do C vừa ghi ra, tự ngắt vòng lặp vô hạn (`timeout 5s`), và **chấm test tự động PASS/FAIL** cho toàn bộ 21 bài thực hành CT175 (66 test cases).
  - Editor **CodeMirror 6** đồng bộ Light/Dark, lưu tự động vào `localStorage`, hỗ trợ thêm/xóa/tải lên/tải xuống file `.c`, `.h`, `.txt`.
- **Mô phỏng Đồ thị tương tác nâng cao (`Cytoscape.js`):**
  - 11 chế độ cho CT175: Phòng thí nghiệm Biểu diễn sống (vẽ đỉnh/cung/khuyên đồng bộ Ma trận kề ↔ Danh sách cung ↔ Danh sách kề ↔ Bậc) + 10 thuật toán chạy từng bước (BFS, DFS Đệ quy vs Stack, Tô 3 màu/2 màu, Tarjan SCC, Moore–Dijkstra, Bellman–Ford & Chu trình âm, Topo Kahn & Ranking, CPM Đường găng, Kruskal/Prim, Ford–Fulkerson & Min-Cut).
  - Hỗ trợ kéo thả đỉnh, đổi layout (`preset`, `circle`, `breadthfirst`, `cose`) và **dán trực tiếp đề bài Moodle (`n m` + danh sách cung)** để chạy mô phỏng ngay trên đồ thị của mình.
- **Engine học tập thống nhất cho 5 học phần ĐH Cần Thơ:**
  - Giao diện **Quiet Academic** (Clean Paper Light / Neutral Carbon Dark) với màu accent riêng cho từng môn, cỡ chữ đọc bài tùy chỉnh (`Nhỏ / Vừa / Lớn`), sao lưu & khôi phục tiến độ JSON.
  - Toán học sắc nét bằng **KaTeX** (`$...$`, `$$...$$`), tô màu cú pháp bằng **Shiki** (fine-grained core chỉ tải C/Java/Bash), sơ đồ SVG có Lightbox phóng to/thu nhỏ, Flashcard 3D lật bằng `Space`, Trắc nghiệm & Thi thử thang 10 có đồng hồ, và Sổ tay tra cứu không dấu chuẩn ARIA.

---

## 5 Học phần sẵn sàng

| Mã môn | Học phần | Nội dung & Công cụ | Khóa `localStorage` (tương thích v1) |
| :--- | :--- | :--- | :--- |
| **CT175** | Lý thuyết đồ thị | 12 bài học + 14 SVG · 11 mô phỏng Cytoscape · 6 buổi thực hành C (21 bài, 66 test tự chấm) · **C WASM IDE** · 48 TN · 36 Flashcard · Sổ tay & 12 bẫy | `ct175_graph_study_v1` |
| **CT176** | Lập trình hướng đối tượng (Java) | 12 bài học · 6 sơ đồ UML · 79 TN + Thi thử thang 10 · 4 đề thi thực hành Java có Rubric 10 điểm & code chuẩn · 60 Flashcard · 14 Errata JLS | `ct176_oop_study_v1` |
| **TN012** | Đại số tuyến tính & Hình học | 13 bài học Markdown + KaTeX · 42 bài tập tự luận giải chi tiết · 2 đề mẫu cuối kỳ có bấm giờ · Sổ tay thuật toán & 12 Errata CTU | `tn012_dstt_study_v1` |
| **CT190** | Nhập môn Trí tuệ nhân tạo | 25 sơ đồ SVG · 80 TN (52 câu Đề gốc + 28 BT) · Thi thử thang 10 · 90 Flashcard 3D · 10 bài giải mẫu chi tiết | `ct190_ai_study_v1` |
| **ML018** | Chủ nghĩa xã hội khoa học | 199 TN (7 chương) · Thi thử thang 10 · 148 Flashcard Hỏi–Đáp · Bảng mẹo con số & link luyện đề Azota | `cnxh_kh_study_v1` |

---

## Cấu trúc thư mục

```text
UniTU/
├── index.html                        # Entry HTML kèm inline script chống nháy theme & SVG favicon
├── vite.config.ts                    # Vite 8 + React + Tailwind v4 + ES Worker + manualChunks
├── vitest.config.ts                  # Vitest + jsdom unit/integration tests
├── public/_redirects                 # SPA fallback cho Cloudflare Pages (/* /index.html 200)
├── .github/workflows/deploy.yml      # GitHub Actions deploy tự động lên GitHub Pages
└── src/
    ├── main.tsx                      # Mount React 19 + BrowserRouter + Theme/Progress providers
    ├── App.tsx                       # Routes: /, /:subjectId, /:subjectId/:tab
    ├── styles/theme.css              # Tailwind v4 + Quiet Academic Light/Dark tokens + KaTeX CSS
    ├── types/study.ts                # Kiểu TypeScript thống nhất cho cả 5 môn
    ├── store/
    │   ├── themeStore.tsx            # Đồng bộ color-scheme & unitu_font_size
    │   └── progressStore.tsx         # Đồng bộ 5 khóa localStorage v1 + Export/Import JSON
    ├── workers/c-runner.worker.ts    # Web Worker biên dịch C (@yowasp/clang) & chạy WASI VFS
    ├── lib/
    │   ├── wasiExec.ts               # Runtime WASI + Virtual FS (dt1.txt, out.txt) & grader
    │   └── cRunner.ts                # Client quản lý Worker + Timeout 5s chống treo tab
    ├── components/
    │   ├── layout/                   # AppHeader (2-row responsive), SettingsDialog
    │   ├── study/                    # DocsLessonReader, LabsWorkspace, QuizPractice, MockExamRunner,
    │   │                             # EssayExercisesView, PracticalExamsView, FlashcardDeck,
    │   │                             # HandbookView, CodeBlock (Shiki core), MarkdownMath, DiagramLightbox
    │   ├── graph/                    # CytoscapeVisualizer, CytoscapeCanvas, algorithms.ts (11 chế độ)
    │   └── c-ide/                    # CPlayground, VirtualFileTabs, TestGraderPanel, samples.ts
    ├── data/
    │   ├── subjects.ts               # Danh mục 5 môn + lazy dynamic loaders
    │   └── ct175/ ct176/ tn012/ ct190/ ml018/
    └── pages/
        ├── HomePage.tsx              # Cổng chọn môn & tổng hợp tiến độ
        └── SubjectWorkspace.tsx      # Khung học tập động theo năng lực từng môn
```

---

## Phát triển & Kiểm thử cục bộ

Yêu cầu **Node.js ≥ 20** (khuyến nghị Node 22+):

```bash
# 1. Cài đặt thư viện
npm install

# 2. Chạy server dev (HMR)
npm run dev

# 3. Kiểm tra kiểu TypeScript (0 lỗi)
npm run typecheck

# 4. Chạy toàn bộ bộ test Vitest (thuật toán đồ thị, toàn vẹn dữ liệu 5 môn, WASI VFS + Timeout)
npm run test

# 5. Build bản production (mặc định base: "/") và xem trước
npm run build
npm run preview
```

---

## Hướng dẫn Deploy miễn phí

### Cách 1: Cloudflare Pages *(Khuyên dùng — Free, không giới hạn băng thông, SPA sạch)*

1. Đẩy nhánh chứa UniTU v2 lên GitHub (ví dụ `main` sau khi merge `feat/v2-react`).
2. Vào [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git** → chọn repo `UniTU`.
3. Điền cấu hình build:
   - **Framework preset:** `Vite` (hoặc `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Environment variables:** *(không cần thêm gì — mặc định `VITE_BASE` là `/`)*
4. Bấm **Save and Deploy**.
   - File `public/_redirects` (`/* /index.html 200`) tự động được copy sang `dist/_redirects`, đảm bảo bấm F5 ở mọi route con (`/ct175/c-ide`, `/tn012/lessons`, ...) không bao giờ bị 404.
   - Tổng kích thước `dist/` khoảng **6.5 MiB** (file lớn nhất `< 750 KiB`), nằm xa dưới giới hạn `25 MiB/file` của Cloudflare Pages.

### Cách 2: GitHub Pages (GitHub Actions)

Dự án đã cấu hình sẵn workflow tại [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) với biến môi trường `VITE_BASE=/UniTU/`:

1. Trên GitHub repo → **Settings** → **Pages** → mục **Build and deployment / Source**, chọn **GitHub Actions**.
2. Push code lên nhánh `main` (hoặc `feat/v2-react`, hoặc bấm **Run workflow** thủ công trong tab **Actions**).
3. Workflow sẽ tự động chạy `npm ci` → `npm run typecheck` → `VITE_BASE=/UniTU/ npm run build`, tạo `dist/404.html` cho SPA routing và deploy lên `https://<username>.github.io/UniTU/`.

Để build thử bản GitHub Pages ngay trên máy (PowerShell):

```powershell
$env:VITE_BASE="/UniTU/"; npm run build; Remove-Item Env:VITE_BASE
```
