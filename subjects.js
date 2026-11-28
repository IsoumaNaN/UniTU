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
