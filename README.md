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
│   └── core.js         # Đồng bộ theme, view-transition, fallback trình duyệt
└── cnxh-kh/            # Trang Sub môn Chủ nghĩa xã hội khoa học (ML018)
    ├── index.html
    ├── cnxh.css / cnxh.js
    └── data/
        ├── mcq.js      # 199 câu trắc nghiệm (từ file PDF 200 câu, khuyết Câu 68)
        └── qa.js       # 148 câu Hỏi–Đáp nhanh (từ file DOCX ML018 Trần Hồng Trang)
└── nhap-mon-ai/        # Trang Sub môn Nhập môn Trí tuệ nhân tạo (CT190 — ĐH Cần Thơ)
    ├── index.html
    ├── ai.css / ai.js
    └── data/
        ├── diagrams.js # 25 sơ đồ SVG (đồ thị, cây Minimax/Alpha-Beta, bản đồ, 8-puzzle, 4-Hậu, CSP)
        ├── mcq.js      # 80 câu trắc nghiệm (52 câu Đề thi thử CK II gốc + 28 bài tập tài liệu 77 trang) & 10 bài giải mẫu
        └── qa.js       # 90 thẻ Flashcard Hỏi–Đáp & Điền khuyết chia 6 chương
```

## Cách chạy

- **Chạy offline trên máy**: Bấm đúp trực tiếp vào `index.html` (trang chủ UniTU) hoặc `cnxh-kh/index.html` (vào thẳng môn CNXH KH).
- **Deploy GitHub Pages (`IsoumaNaN/UniTU`)**: Push lên nhánh `main` → vào *Settings → Pages → Deploy from a branch (`main` / `/root`)*.
