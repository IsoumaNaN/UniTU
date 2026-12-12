/**
 * UniTU v2 — Core Domain Types covering all 5 CTU subjects:
 * CT175 (Lý thuyết đồ thị), CT176 (Lập trình HĐT Java),
 * TN012 (Đại số tuyến tính & Hình học), CT190 (Nhập môn AI), ML018 (CNXH KH).
 */

export type SubjectId = "ct175" | "ct176" | "tn012" | "ct190" | "ml018";

export type SubjectCapability =
  | "lessons"
  | "visualizer"
  | "labs"
  | "playground"
  | "mcq"
  | "mock-exam"
  | "flashcards"
  | "exercises"
  | "practical-exams"
  | "worked-examples"
  | "handbook";

export interface SubjectStats {
  chapters: number;
  lessons?: number;
  labs?: number;
  mcq: number;
  qa: number;
  exams?: number;
  exercises?: number;
  total: number;
}

export interface SubjectConfig {
  id: SubjectId;
  legacyId: string;
  code: string;
  name: string;
  shortName: string;
  group: string;
  status: "ready" | "planned";
  storageKey: string;
  accent: string;
  accentDark: string;
  description: string;
  unitLabel?: string;
  stats: SubjectStats;
  features: string[];
  capabilities: SubjectCapability[];
  defaultTab?: string;
}

export interface PlannedSubjectConfig {
  id: string;
  code: string;
  name: string;
  shortName: string;
  group: string;
  status: "planned";
  storageKey: string;
  accent: string;
  accentDark: string;
  description: string;
  stats: SubjectStats;
  features: string[];
}

export interface ChapterMeta {
  id: number | string;
  short: string;
  title: string;
  weeks?: string;
  summary?: string;
}

export interface DiagramEntry {
  id?: string;
  title: string;
  caption?: string;
  svg: string;
}

export type LessonBlock =
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "code"; code: string; filename?: string; language?: string }
  | { type: "table"; caption?: string; headers: string[]; rows: string[][] }
  | {
      type: "callout";
      kind?: "note" | "tip" | "warn" | "trap" | "err" | "info" | string;
      title?: string;
      text: string;
    }
  | { type: "diagram"; id: string };

export interface LessonSection {
  id?: string;
  heading: string;
  blocks: LessonBlock[];
}

export interface LessonItem {
  id: string;
  chapter: number | string;
  code: string;
  title: string;
  summary: string;
  readMin?: number;
  diagram?: string;
  vizMode?: string;
  vizLabel?: string;
  sections?: LessonSection[];
  /** Markdown + KaTeX body (used by TN012) */
  content?: string;
  errataCount?: number;
  takeaways?: string[];
  keyTakeaways?: string[];
  practiceChapter?: number | string;
}

export interface LabTestCase {
  id: string;
  name: string;
  stdin?: string;
  /** Virtual files pre-populated before executing the compiled WASM program (e.g. dt1.txt) */
  files?: Record<string, string>;
  expectedStdout?: string;
  /** Expected contents of files written by the C program (e.g. output.txt) */
  expectedFiles?: Record<string, string>;
  /** Trim trailing spaces/newlines when comparing output (defaults to true) */
  normalizeWhitespace?: boolean;
  description?: string;
}

export interface LabExercise {
  id: string;
  title: string;
  kind: string;
  spec: string;
  sampleIO?: string;
  trap?: string;
  code: string;
  starterCode?: string;
  initialFiles?: Record<string, string>;
  testCases?: LabTestCase[];
}

export interface LabBugHunt {
  title: string;
  buggyCode: string;
  answer: string;
}

export interface LabSession {
  id: string;
  code: string;
  week?: string;
  title: string;
  diagram?: string;
  vizMode?: string;
  summary: string;
  bugHunt?: LabBugHunt;
  exercises: LabExercise[];
}

export interface McqContextFile {
  name?: string;
  filename?: string;
  code: string;
}

export interface McqContext {
  id: string;
  title: string;
  diagram?: string;
  note?: string;
  code?: string;
  files?: McqContextFile[];
}

export interface McqSetMeta {
  id: number | string;
  label?: string;
  title?: string;
  desc?: string;
  chapters?: (number | string)[];
  from?: number;
  to?: number;
  url?: string;
}

export interface McqQuestion {
  id: number | string;
  chapter: number | string;
  set?: number | string;
  origLabel?: string;
  q: string;
  options: string[];
  /** 0-based index (preferred) or letter "A".."D" */
  answer: number | string;
  explain?: string;
  note?: string;
  trap?: boolean;
  errata?: boolean | string;
  pdfAnswer?: number | string;
  diagram?: string;
  context?: string;
  code?: string;
  keepOrder?: boolean;
}

export interface FlashcardItem {
  id: number | string;
  chapter: number | string;
  type?: string;
  q: string;
  a: string;
  note?: string;
  full?: string;
  code?: string;
  diagram?: string;
}

export interface HandbookTable {
  id?: string;
  title?: string;
  caption?: string;
  headers: string[];
  rows: string[][];
  note?: string;
}

export interface CodeTemplate {
  id?: string;
  title: string;
  filename?: string;
  tag?: string;
  summary?: string;
  language?: string;
  code: string;
  tips?: string[];
}

export interface ErrataItem {
  id?: number | string;
  chapter?: number | string;
  source?: string;
  severity?: string;
  title: string;
  detail?: string;
  issue?: string;
  fix?: string;
}

export interface CheatsheetItem {
  key: string;
  desc: string;
}

export interface CheatsheetGroup {
  group: string;
  items: CheatsheetItem[];
}

export interface WorkedExample {
  id: string;
  chapter: number | string;
  title: string;
  summary?: string;
  steps?: string[];
  table?: HandbookTable;
  answer?: string;
  tip?: string;
  diagram?: string;
}

export interface SourceItem {
  id?: string;
  title: string;
  badge?: string;
  detail: string;
}

export interface HandbookData {
  tables?: HandbookTable[];
  algoTable?: HandbookTable | null;
  errataTable?: HandbookTable | null;
  templates?: CodeTemplate[];
  errata?: ErrataItem[];
  cheatsheet?: CheatsheetGroup[];
  workedExamples?: WorkedExample[];
  azotaSets?: McqSetMeta[];
  sources?: SourceItem[] | Record<string, string>;
}

export interface EssayExercise {
  id: number | string;
  chapter: number | string;
  level?: number | string;
  levelLabel?: string;
  title: string;
  problem: string;
  solution: string;
}

export interface PracticalExamRubricItem {
  id: string;
  points: number | string;
  text: string;
}

export interface PracticalExamPart {
  title: string;
  items: PracticalExamRubricItem[];
}

export interface PracticalExamSolutionFile {
  filename: string;
  summary?: string;
  code: string;
  language?: string;
}

export interface EssayExamQuestion {
  num: number;
  points: string;
  title: string;
  hint?: string;
  problem: string;
  solution: string;
}

export interface PracticalExam {
  id: string;
  code?: string;
  badge?: string;
  title: string;
  semester?: string;
  desc?: string;
  durationMin: number;
  totalPoints: number | string;
  relation?: string;
  diagram?: string;
  submitNote?: string;
  partA?: PracticalExamPart;
  partB?: PracticalExamPart;
  hints?: string[];
  pitfalls?: string[];
  solutions?: PracticalExamSolutionFile[];
  questions?: EssayExamQuestion[];
}

export interface SubjectBundle {
  subject: SubjectConfig;
  chapters: ChapterMeta[];
  sets?: McqSetMeta[];
  contexts?: Record<string, McqContext>;
  diagrams?: Record<string, DiagramEntry>;
  lessons?: LessonItem[];
  labs?: LabSession[];
  mcq?: McqQuestion[];
  flashcards?: FlashcardItem[];
  exercises?: EssayExercise[];
  practicalExams?: PracticalExam[];
  handbook?: HandbookData;
}

export interface McqProgressRecord {
  mastered?: boolean;
  wrong?: number;
  right?: number;
  starred?: boolean;
  review?: boolean;
}

export interface ExamHistoryRecord {
  date: string;
  score: number;
  correct: number;
  total: number;
  durationSec?: number;
  label?: string;
  scopeLabel?: string;
}

export interface ProgressState {
  mcq: Record<string, McqProgressRecord>;
  /** Stores flashcards, lessons ("l-01"), labs ("lab-1"), practical exams ("de-1") as "mastered" | "review" */
  qa: Record<string, "mastered" | "review" | string>;
  labChecks: Record<string, boolean>;
  rubrics: Record<string, Record<string, boolean>>;
  exams: ExamHistoryRecord[];
  lastLessonId?: string;
  lastLabId?: string;
  lastExamId?: string;
}

export const SUBJECT_STORAGE_KEYS: Record<SubjectId, string> = {
  ct175: "ct175_graph_study_v1",
  ct176: "ct176_oop_study_v1",
  tn012: "tn012_dstt_study_v1",
  ct190: "ct190_ai_study_v1",
  ml018: "cnxh_kh_study_v1",
};
