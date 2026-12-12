# UniTU — Cổng Ôn Thi Đại Học

Web tổng hợp ôn thi cuối kỳ các môn đại học (chạy tĩnh 100%, không cần backend/build, sẵn sàng deploy GitHub Pages hoặc mở offline).

## Cấu trúc dự án

```text
UniTU/
├── index.html          # Trang Main (Cổng chọn môn & tổng hợp tiến độ)
├── home.css / home.js  # Giao diện & logic trang Main
├── subjects.js         # Danh sách các môn học
├── shared/
│   ├── base.css        # Hệ thống màu Sáng/Tối, animation, dialog, accordion dùng chung
│   ├── core.js         # Đồng bộ theme, view-transition, fallback trình duyệt
│   └── subpage-quiet.css # Lớp đồng bộ phong cách tối giản cho các trang ôn trắc nghiệm cũ
├── cnxh-kh/            # Trang Sub môn Chủ nghĩa xã hội khoa học (ML018)
│   ├── index.html
│   ├── cnxh.css / cnxh.js
│   └── data/
│       ├── mcq.js      # 199 câu trắc nghiệm (từ file PDF 200 câu, khuyết Câu 68)
│       └── qa.js       # 148 câu Hỏi–Đáp nhanh (từ file DOCX ML018 Trần Hồng Trang)
├── nhap-mon-ai/        # Trang Sub môn Nhập môn Trí tuệ nhân tạo (CT190 — ĐH Cần Thơ)
│   ├── index.html
│   ├── ai.css / ai.js
│   └── data/
│       ├── diagrams.js # 25 sơ đồ SVG (đồ thị, cây Minimax/Alpha-Beta, bản đồ, 8-puzzle, 4-Hậu, CSP)
│       ├── mcq.js      # 80 câu trắc nghiệm (52 câu Đề thi thử CK II gốc + 28 bài tập tài liệu 77 trang) & 10 bài giải mẫu
│       └── qa.js       # 90 thẻ Flashcard Hỏi–Đáp & Điền khuyết chia 6 chương
├── dai-so-tuyen-tinh/  # Trang Sub môn Đại số tuyến tính & Hình học (TN012 — ĐH Cần Thơ, dạng ôn tập tự luận)
│   ├── index.html
│   ├── dstt.css / dstt.js
│   └── data/
│       ├── lessons.js  # 13 bài học lý thuyết KaTeX (Giáo trình CTU Hồ Hữu Lộc + trực giác Gilbert Strang MIT)
│       ├── exercises.js# 42 bài tập tự luận phân 3 mức kèm lời giải chi tiết từng bước
│       ├── exams.js    # 2 Đề mẫu tự luận cuối kỳ (Form 3 câu Chương 1 60p & Tổng hợp 5 câu 100p) có đồng hồ bấm giờ
│       └── handbook.js # Sổ tay 10 thuật toán giải nhanh, 6 bảng công thức & 12 đính chính Errata sách CTU 2017
├── lap-trinh-hdt/      # Trang Sub môn Lập trình hướng đối tượng (CT176 — Java, ĐH Cần Thơ: cả học & ôn tập)
│   ├── index.html
│   ├── oop.css / oop.js
│   └── data/
│       ├── diagrams.js # 6 sơ đồ lớp UML chuẩn SVG (CBCC/CBGD, LapTrinhVien/CongTyWeb & 4 đề thi thực hành)
│       ├── lessons.js  # 12 bài học lý thuyết OOP Java chia 6 chương (đọc từ gốc, code ví dụ, bẫy thi CT176)
│       ├── mcq.js      # 79 câu trắc nghiệm (29 câu BT Lý thuyết CBCC + 50 câu Đề cương Java) & bối cảnh mã nguồn
│       ├── exams.js    # 4 Đề thi thực hành Java chính thức (TS. Phan Thượng Cang) kèm thang điểm tự chấm & 8 file giải mẫu
│       └── qa.js       # 60 thẻ Flashcard 3D, 5 bảng so sánh OOP, 4 khung code phòng thi & 14 đính chính Errata JLS
└── ly-thuyet-do-thi/   # Trang Sub môn Lý thuyết đồ thị (CT175 — C thuần, ĐH Cần Thơ · Thầy Thức)
    ├── index.html
    ├── graph.css / graph.js
    ├── visualizer.js   # Phòng mô phỏng trực quan 11 chế độ (Đồ thị sống ↔ MTK/DSC, BFS, DFS, 3 màu/2 màu, Tarjan, Dijkstra, Bellman-Ford, Topo, CPM, Kruskal/Prim, Ford-Fulkerson)
    └── data/
        ├── diagrams.js # 14 sơ đồ SVG trực quan toàn bộ 13 tuần học (Light/Dark adaptive)
        ├── lessons.js  # 12 bài học lý thuyết trực quan chia 6 chuyên đề bám sát đề cương CT175
        ├── labs.js     # 6 buổi thực hành lập trình C (đề dựng lại, input/output mẫu, săn lỗi code mẫu & code C chuẩn)
        ├── mcq.js      # 48 câu trắc nghiệm lý thuyết & chạy tay kèm giải thích chi tiết
        └── qa.js       # 36 thẻ Flashcard 3D, bảng ánh xạ bài toán → thuật toán, khung code C & 12 bẫy kinh điển CT175
```

## Cách chạy

- **Chạy offline trên máy**: Bấm đúp trực tiếp vào `index.html` (trang chủ UniTU) hoặc vào thẳng từng môn (`ly-thuyet-do-thi/index.html`, `lap-trinh-hdt/index.html`, `dai-so-tuyen-tinh/index.html`, `nhap-mon-ai/index.html`, `cnxh-kh/index.html`).
- **Deploy GitHub Pages (`IsoumaNaN/UniTU`)**: Push lên nhánh `main` → vào *Settings → Pages → Deploy from a branch (`main` / `/root`)*.
