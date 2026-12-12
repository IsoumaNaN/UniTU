// Danh sách môn học hiển thị trên trang chủ UniTU
// Muốn thêm môn mới: tạo thư mục con (ví dụ: triet-hoc/index.html) rồi thêm 1 mục vào mảng bên dưới.
window.UNITU_SUBJECTS = [
  {
    id: "cnxh-kh",
    code: "ML018",
    name: "Chủ nghĩa xã hội khoa học",
    shortName: "CNXH KH",
    group: "Lý luận chính trị",
    status: "ready",
    href: "./cnxh-kh/index.html",
    accent: "#a61b34",
    accentDark: "#f45d78",
    description: "Trọn bộ ôn cuối kỳ gồm 199 câu trắc nghiệm (PDF 200 câu) và 148 câu Hỏi–Đáp nhanh (DOCX Trần Hồng Trang) chia 7 chương.",
    stats: {
      chapters: 7,
      mcq: 199,
      qa: 148,
      total: 347
    },
    storageKey: "cnxh_kh_study_v1",
    features: ["Trắc nghiệm 199 câu", "Thi thử thang 10", "Flashcard 3D", "Bảng mẹo con số"]
  },
  {
    id: "nhap-mon-ai",
    code: "CT190",
    name: "Nhập môn Trí tuệ nhân tạo",
    shortName: "Nhập môn AI",
    group: "Công nghệ thông tin",
    status: "ready",
    href: "./nhap-mon-ai/index.html",
    accent: "#0f52ba",
    accentDark: "#56b4ff",
    description: "Trọn bộ ôn cuối kỳ ĐH Cần Thơ gồm 80 câu trắc nghiệm (52 câu Đề thi thử CK II gốc + 28 bài tập tài liệu 77 trang), 90 Flashcard, 25 sơ đồ SVG & 10 bài giải mẫu.",
    stats: {
      chapters: 6,
      mcq: 80,
      qa: 90,
      total: 170
    },
    storageKey: "ct190_ai_study_v1",
    features: ["Đề gốc 52 câu + 28 BT", "25 sơ đồ SVG", "90 Flashcard 3D", "10 bài giải mẫu"]
  },
  {
    id: "dai-so-tuyen-tinh",
    code: "TN012",
    name: "Đại số tuyến tính và Hình học",
    shortName: "ĐSTT & Hình học",
    group: "Khoa học Tự nhiên",
    status: "ready",
    href: "./dai-so-tuyen-tinh/index.html",
    accent: "#0f766e",
    accentDark: "#2dd4bf",
    description: "Bộ ôn tập tự luận chuẩn ĐH Cần Thơ (Giáo trình Hồ Hữu Lộc + trực giác Gilbert Strang MIT): 13 bài học lý thuyết, 42 bài tập tự luận giải chi tiết, 2 đề mẫu cuối kỳ & đính chính 12+ Errata sách gốc.",
    stats: {
      chapters: 4,
      mcq: 42,
      qa: 13,
      total: 55
    },
    storageKey: "tn012_dstt_study_v1",
    features: ["13 bài học KaTeX", "42 bài tự luận giải tay", "Đề mẫu 3 câu CK", "Sổ tay & Errata CTU"]
  },
  {
    id: "lap-trinh-hdt",
    code: "CT176",
    name: "Lập trình hướng đối tượng",
    shortName: "Lập trình HĐT",
    group: "Công nghệ thông tin",
    status: "ready",
    href: "./lap-trinh-hdt/index.html",
    accent: "#b45309",
    accentDark: "#f59e0b",
    description: "Học & ôn trọn bộ OOP Java ĐH Cần Thơ: 12 bài học lý thuyết 6 chương, 79 câu trắc nghiệm + thi thử thang 10, 4 đề thi thực hành Java chính thức (có lời giải chuẩn), 60 Flashcard, 6 sơ đồ UML & 14 đính chính Errata JLS.",
    stats: {
      chapters: 6,
      mcq: 79,
      qa: 76,
      total: 155
    },
    storageKey: "ct176_oop_study_v1",
    features: ["12 bài học Java OOP", "79 câu TN + Thi thử", "4 đề thực hành + Code", "60 Flashcard & 14 Errata"]
  },
  {
    id: "ly-thuyet-do-thi",
    code: "CT175",
    name: "Lý thuyết đồ thị",
    shortName: "Lý thuyết đồ thị",
    group: "Công nghệ thông tin",
    status: "ready",
    href: "./ly-thuyet-do-thi/index.html",
    accent: "#6d28d9",
    accentDark: "#a78bfa",
    description: "Học lý thuyết trực quan & thực hành C thuần chuẩn CT175 ĐH Cần Thơ (Thầy Thức): 12 bài học kèm 14 sơ đồ SVG, 11 chế độ mô phỏng thuật toán từng bước, 6 buổi thực hành C có săn lỗi code mẫu, 48 câu trắc nghiệm & 36 Flashcard.",
    stats: {
      chapters: 6,
      mcq: 48,
      qa: 54,
      total: 102
    },
    storageKey: "ct175_graph_study_v1",
    features: ["11 mô phỏng trực quan", "12 bài học + 14 SVG", "6 buổi thực hành C", "48 TN + 36 Flashcard"]
  },
  {
    id: "triet-hoc",
    code: "ML014",
    name: "Triết học Mác – Lênin",
    shortName: "Triết học",
    group: "Lý luận chính trị",
    status: "planned",
    href: "",
    accent: "#2563eb",
    accentDark: "#60a5fa",
    description: "Khung môn học dự kiến — khi bạn có file đề ôn, chỉ cần thêm thư mục triet-hoc/ và đổi status thành 'ready'.",
    stats: { chapters: 3, mcq: 0, qa: 0, total: 0 },
    storageKey: "triet_hoc_study_v1",
    features: ["Sắp thêm tài liệu"]
  },
  {
    id: "ktct",
    code: "ML016",
    name: "Kinh tế chính trị Mác – Lênin",
    shortName: "KTCT",
    group: "Lý luận chính trị",
    status: "planned",
    href: "",
    accent: "#0d9488",
    accentDark: "#2dd4bf",
    description: "Khung môn học dự kiến — hỗ trợ sẵn trắc nghiệm, công thức giá trị thặng dư, flashcard và thi thử.",
    stats: { chapters: 6, mcq: 0, qa: 0, total: 0 },
    storageKey: "ktct_study_v1",
    features: ["Sắp thêm tài liệu"]
  },
  {
    id: "tthcm",
    code: "ML019",
    name: "Tư tưởng Hồ Chí Minh",
    shortName: "TTHCM",
    group: "Lý luận chính trị",
    status: "planned",
    href: "",
    accent: "#d97706",
    accentDark: "#fbbf24",
    description: "Khung môn học dự kiến — tổng hợp mốc thời gian, trích dẫn và ngân hàng câu hỏi cuối kỳ.",
    stats: { chapters: 6, mcq: 0, qa: 0, total: 0 },
    storageKey: "tthcm_study_v1",
    features: ["Sắp thêm tài liệu"]
  },
  {
    id: "lsd",
    code: "ML021",
    name: "Lịch sử Đảng Cộng sản Việt Nam",
    shortName: "Lịch sử Đảng",
    group: "Lý luận chính trị",
    status: "planned",
    href: "",
    accent: "#7c3aed",
    accentDark: "#a78bfa",
    description: "Khung môn học dự kiến — dòng thời gian các kỳ Đại hội Đảng, trắc nghiệm & ôn nhanh.",
    stats: { chapters: 3, mcq: 0, qa: 0, total: 0 },
    storageKey: "lsd_study_v1",
    features: ["Sắp thêm tài liệu"]
  }
];
