import {
  SUBJECT_STORAGE_KEYS,
  type PlannedSubjectConfig,
  type SubjectBundle,
  type SubjectConfig,
  type SubjectId,
} from "@/types/study";

export const SUBJECTS: SubjectConfig[] = [
  {
    id: "ct175",
    legacyId: "ly-thuyet-do-thi",
    code: "CT175",
    name: "Lý thuyết đồ thị",
    shortName: "Lý thuyết đồ thị",
    group: "Công nghệ thông tin",
    status: "ready",
    storageKey: SUBJECT_STORAGE_KEYS.ct175,
    accent: "#6d28d9",
    accentDark: "#a78bfa",
    description:
      "Học lý thuyết trực quan & thực hành C thuần chuẩn CT175 ĐH Cần Thơ (Thầy Thức & ELSE CTU): 12 bài học kèm 14 sơ đồ SVG, 11 chế độ mô phỏng Cytoscape từng bước, 6 buổi thực hành C (25 bài) kèm trình biên dịch WASM & chấm test tự động, 54 câu trắc nghiệm & 41 Flashcard.",
    unitLabel: "Chuyên đề",
    stats: {
      chapters: 6,
      lessons: 12,
      labs: 6,
      mcq: 54,
      qa: 41,
      total: 113,
    },
    features: [
      "11 mô phỏng Cytoscape",
      "Trình biên dịch C WASM + chấm test",
      "12 bài học + 14 SVG",
      "6 buổi thực hành C (25 bài)",
      "54 TN + 41 Flashcard",
    ],
    capabilities: [
      "lessons",
      "visualizer",
      "labs",
      "playground",
      "mcq",
      "mock-exam",
      "flashcards",
      "handbook",
    ],
    defaultTab: "overview",
  },
  {
    id: "ct176",
    legacyId: "lap-trinh-hdt",
    code: "CT176",
    name: "Lập trình hướng đối tượng",
    shortName: "Lập trình HĐT",
    group: "Công nghệ thông tin",
    status: "ready",
    storageKey: SUBJECT_STORAGE_KEYS.ct176,
    accent: "#b45309",
    accentDark: "#f59e0b",
    description:
      "Học & ôn trọn bộ OOP Java ĐH Cần Thơ: 12 bài học lý thuyết 6 chương, 79 câu trắc nghiệm + thi thử thang 10, 4 đề thi thực hành Java chính thức (có lời giải chuẩn), 60 Flashcard, 6 sơ đồ UML & 14 đính chính Errata JLS.",
    unitLabel: "Chương",
    stats: {
      chapters: 6,
      lessons: 12,
      mcq: 79,
      qa: 60,
      exams: 4,
      total: 155,
    },
    features: [
      "12 bài học Java OOP",
      "79 câu TN + Thi thử",
      "4 đề thực hành + Code",
      "60 Flashcard & 14 Errata",
    ],
    capabilities: [
      "lessons",
      "mcq",
      "mock-exam",
      "practical-exams",
      "flashcards",
      "handbook",
    ],
    defaultTab: "overview",
  },
  {
    id: "tn012",
    legacyId: "dai-so-tuyen-tinh",
    code: "TN012",
    name: "Đại số tuyến tính và Hình học",
    shortName: "ĐSTT & Hình học",
    group: "Khoa học Tự nhiên",
    status: "ready",
    storageKey: SUBJECT_STORAGE_KEYS.tn012,
    accent: "#0f766e",
    accentDark: "#2dd4bf",
    description:
      "Bộ ôn tập tự luận chuẩn ĐH Cần Thơ (Giáo trình Hồ Hữu Lộc + trực giác Gilbert Strang MIT): 13 bài học lý thuyết KaTeX, 42 bài tập tự luận giải chi tiết, 2 đề mẫu cuối kỳ & đính chính 12+ Errata sách gốc.",
    unitLabel: "Chương",
    stats: {
      chapters: 4,
      lessons: 13,
      mcq: 0,
      qa: 0,
      exercises: 42,
      exams: 2,
      total: 55,
    },
    features: [
      "13 bài học KaTeX",
      "42 bài tự luận giải tay",
      "2 đề mẫu cuối kỳ",
      "Sổ tay & 12 Errata CTU",
    ],
    capabilities: ["lessons", "exercises", "practical-exams", "handbook"],
    defaultTab: "overview",
  },
  {
    id: "ct190",
    legacyId: "nhap-mon-ai",
    code: "CT190",
    name: "Nhập môn Trí tuệ nhân tạo",
    shortName: "Nhập môn AI",
    group: "Công nghệ thông tin",
    status: "ready",
    storageKey: SUBJECT_STORAGE_KEYS.ct190,
    accent: "#0f52ba",
    accentDark: "#56b4ff",
    description:
      "Trọn bộ ôn cuối kỳ ĐH Cần Thơ gồm 80 câu trắc nghiệm (52 câu Đề thi thử CK II gốc + 28 bài tập tài liệu 77 trang), 90 Flashcard, 25 sơ đồ SVG & 10 bài giải mẫu.",
    unitLabel: "Chương",
    stats: {
      chapters: 6,
      mcq: 80,
      qa: 90,
      total: 170,
    },
    features: [
      "Đề gốc 52 câu + 28 BT",
      "25 sơ đồ SVG",
      "90 Flashcard 3D",
      "10 bài giải mẫu",
    ],
    capabilities: [
      "mcq",
      "mock-exam",
      "flashcards",
      "worked-examples",
      "handbook",
    ],
    defaultTab: "overview",
  },
  {
    id: "ml018",
    legacyId: "cnxh-kh",
    code: "ML018",
    name: "Chủ nghĩa xã hội khoa học",
    shortName: "CNXH KH",
    group: "Lý luận chính trị",
    status: "ready",
    storageKey: SUBJECT_STORAGE_KEYS.ml018,
    accent: "#a61b34",
    accentDark: "#f45d78",
    description:
      "Trọn bộ ôn cuối kỳ gồm 199 câu trắc nghiệm (PDF 200 câu) và 148 câu Hỏi–Đáp nhanh (DOCX Trần Hồng Trang) chia 7 chương.",
    unitLabel: "Chương",
    stats: {
      chapters: 7,
      mcq: 199,
      qa: 148,
      total: 347,
    },
    features: [
      "Trắc nghiệm 199 câu",
      "Thi thử thang 10",
      "Flashcard 3D (148 câu)",
      "Bảng mẹo con số & Azota",
    ],
    capabilities: ["mcq", "mock-exam", "flashcards", "handbook"],
    defaultTab: "overview",
  },
];

export const PLANNED_SUBJECTS: PlannedSubjectConfig[] = [
  {
    id: "triet-hoc",
    code: "ML014",
    name: "Triết học Mác – Lênin",
    shortName: "Triết học",
    group: "Lý luận chính trị",
    status: "planned",
    storageKey: "triet_hoc_study_v1",
    accent: "#2563eb",
    accentDark: "#60a5fa",
    description:
      "Khung môn học dự kiến — khi bạn có file đề ôn, chỉ cần thêm module dữ liệu và bật trạng thái sẵn sàng.",
    stats: { chapters: 3, mcq: 0, qa: 0, total: 0 },
    features: ["Sắp thêm tài liệu"],
  },
  {
    id: "ktct",
    code: "ML016",
    name: "Kinh tế chính trị Mác – Lênin",
    shortName: "KTCT",
    group: "Lý luận chính trị",
    status: "planned",
    storageKey: "ktct_study_v1",
    accent: "#0d9488",
    accentDark: "#2dd4bf",
    description:
      "Khung môn học dự kiến — hỗ trợ sẵn trắc nghiệm, công thức giá trị thặng dư, flashcard và thi thử.",
    stats: { chapters: 6, mcq: 0, qa: 0, total: 0 },
    features: ["Sắp thêm tài liệu"],
  },
  {
    id: "tthcm",
    code: "ML019",
    name: "Tư tưởng Hồ Chí Minh",
    shortName: "TTHCM",
    group: "Lý luận chính trị",
    status: "planned",
    storageKey: "tthcm_study_v1",
    accent: "#d97706",
    accentDark: "#fbbf24",
    description:
      "Khung môn học dự kiến — tổng hợp mốc thời gian, trích dẫn và ngân hàng câu hỏi cuối kỳ.",
    stats: { chapters: 6, mcq: 0, qa: 0, total: 0 },
    features: ["Sắp thêm tài liệu"],
  },
  {
    id: "lsd",
    code: "ML021",
    name: "Lịch sử Đảng Cộng sản Việt Nam",
    shortName: "Lịch sử Đảng",
    group: "Lý luận chính trị",
    status: "planned",
    storageKey: "lsd_study_v1",
    accent: "#7c3aed",
    accentDark: "#a78bfa",
    description:
      "Khung môn học dự kiến — dòng thời gian các kỳ Đại hội Đảng, trắc nghiệm & ôn nhanh.",
    stats: { chapters: 3, mcq: 0, qa: 0, total: 0 },
    features: ["Sắp thêm tài liệu"],
  },
];

export const SUBJECT_BY_ID: Record<SubjectId, SubjectConfig> = Object.fromEntries(
  SUBJECTS.map((s) => [s.id, s]),
) as Record<SubjectId, SubjectConfig>;

export function isSubjectId(id: string | undefined): id is SubjectId {
  return Boolean(id && id in SUBJECT_BY_ID);
}

export function getSubjectConfig(id: string | undefined): SubjectConfig | undefined {
  if (!id) return undefined;
  return SUBJECT_BY_ID[id as SubjectId] ?? SUBJECTS.find((s) => s.legacyId === id);
}

export async function loadSubjectBundle(id: SubjectId): Promise<SubjectBundle> {
  switch (id) {
    case "ct175": {
      const mod = await import("./ct175");
      return mod.bundle;
    }
    case "ct176": {
      const mod = await import("./ct176");
      return mod.bundle;
    }
    case "tn012": {
      const mod = await import("./tn012");
      return mod.bundle;
    }
    case "ct190": {
      const mod = await import("./ct190");
      return mod.bundle;
    }
    case "ml018": {
      const mod = await import("./ml018");
      return mod.bundle;
    }
    default: {
      const exhaustive: never = id;
      throw new Error(`Unknown subject id: ${String(exhaustive)}`);
    }
  }
}
