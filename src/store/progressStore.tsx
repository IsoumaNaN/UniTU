import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  SUBJECT_STORAGE_KEYS,
  type ExamHistoryRecord,
  type McqProgressRecord,
  type ProgressState,
  type SubjectId,
} from "@/types/study";

export const ALL_SUBJECT_IDS: SubjectId[] = ["ct175", "ct176", "tn012", "ct190", "ml018"];

export interface NormalizedMcqRecord {
  mastered: boolean;
  wrong: number;
  right: number;
  starred: boolean;
  review: boolean;
}

export interface SubjectProgressSummary {
  mastered: number;
  total: number;
  mcqMastered: number;
  qaMastered: number;
  examsCount: number;
  bestScore: number | null;
}

export interface ProgressContextValue {
  progressBySubject: Record<SubjectId, ProgressState>;
  getProgress: (subjectId: SubjectId) => ProgressState;
  getSubjectSummary: (subjectId: SubjectId, totalItems?: number) => SubjectProgressSummary;
  getMcqRecord: (subjectId: SubjectId, itemId: number | string) => NormalizedMcqRecord;
  recordMcqAnswer: (subjectId: SubjectId, itemId: number | string, isCorrect: boolean) => void;
  patchMcqRecord: (
    subjectId: SubjectId,
    itemId: number | string,
    patch: Partial<McqProgressRecord>,
  ) => void;
  toggleMcqStar: (subjectId: SubjectId, itemId: number | string) => void;
  toggleMcqMastered: (subjectId: SubjectId, itemId: number | string) => void;
  getQaStatus: (subjectId: SubjectId, itemId: number | string) => string | null;
  isQaMastered: (subjectId: SubjectId, itemId: number | string) => boolean;
  setQaStatus: (
    subjectId: SubjectId,
    itemId: number | string,
    status: "mastered" | "review" | null,
  ) => void;
  toggleQaMastered: (subjectId: SubjectId, itemId: number | string) => void;
  isLabChecked: (subjectId: SubjectId, exerciseId: string) => boolean;
  setLabCheck: (subjectId: SubjectId, exerciseId: string, checked: boolean) => void;
  toggleLabCheck: (subjectId: SubjectId, exerciseId: string) => void;
  getExamRubric: (subjectId: SubjectId, examId: string) => Record<string, boolean>;
  setRubricItem: (
    subjectId: SubjectId,
    examId: string,
    rubricItemId: string,
    checked: boolean,
  ) => void;
  toggleRubricItem: (subjectId: SubjectId, examId: string, rubricItemId: string) => void;
  addExamRecord: (
    subjectId: SubjectId,
    record: Omit<ExamHistoryRecord, "date"> & { date?: string },
  ) => void;
  setLastViewed: (
    subjectId: SubjectId,
    patch: { lastLessonId?: string; lastLabId?: string; lastExamId?: string },
  ) => void;
  exportSubjectJson: (subjectId: SubjectId) => string;
  importSubjectJson: (subjectId: SubjectId, jsonText: string) => { ok: boolean; error?: string };
  resetSubjectProgress: (subjectId: SubjectId) => void;
  exportAllJson: () => string;
  importAllJson: (
    jsonText: string,
  ) => { ok: boolean; importedSubjects: SubjectId[]; error?: string };
  resetAllProgress: () => void;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

export function createEmptyProgress(): ProgressState {
  return {
    mcq: {},
    qa: {},
    labChecks: {},
    rubrics: {},
    exams: [],
  };
}

export function sanitizeProgress(raw: unknown): ProgressState {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== "object") return base;
  const obj = raw as Record<string, unknown>;

  if (obj.mcq && typeof obj.mcq === "object" && !Array.isArray(obj.mcq)) {
    const cleanMcq: Record<string, McqProgressRecord> = {};
    for (const [k, v] of Object.entries(obj.mcq as Record<string, unknown>)) {
      if (v && typeof v === "object") {
        const rec = v as Record<string, unknown>;
        cleanMcq[k] = {
          mastered: Boolean(rec.mastered),
          wrong: Number(rec.wrong) || 0,
          right: Number(rec.right) || 0,
          starred: Boolean(rec.starred),
          ...(rec.review !== undefined ? { review: Boolean(rec.review) } : {}),
        };
      }
    }
    base.mcq = cleanMcq;
  }

  if (obj.qa && typeof obj.qa === "object" && !Array.isArray(obj.qa)) {
    const cleanQa: Record<string, string> = {};
    for (const [k, v] of Object.entries(obj.qa as Record<string, unknown>)) {
      if (typeof v === "string" && v) {
        cleanQa[k] = v;
      }
    }
    base.qa = cleanQa;
  }

  if (obj.labChecks && typeof obj.labChecks === "object" && !Array.isArray(obj.labChecks)) {
    const cleanChecks: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(obj.labChecks as Record<string, unknown>)) {
      cleanChecks[k] = Boolean(v);
    }
    base.labChecks = cleanChecks;
  }

  if (obj.rubrics && typeof obj.rubrics === "object" && !Array.isArray(obj.rubrics)) {
    const cleanRubrics: Record<string, Record<string, boolean>> = {};
    for (const [examId, map] of Object.entries(obj.rubrics as Record<string, unknown>)) {
      if (map && typeof map === "object" && !Array.isArray(map)) {
        const cleanMap: Record<string, boolean> = {};
        for (const [rk, rv] of Object.entries(map as Record<string, unknown>)) {
          cleanMap[rk] = Boolean(rv);
        }
        cleanRubrics[examId] = cleanMap;
      }
    }
    base.rubrics = cleanRubrics;
  }

  if (Array.isArray(obj.exams)) {
    base.exams = obj.exams
      .filter((e): e is Record<string, unknown> => Boolean(e && typeof e === "object"))
      .map((e) => ({
        date: typeof e.date === "string" ? e.date : new Date().toISOString(),
        score: Number(e.score) || 0,
        correct: Number(e.correct) || 0,
        total: Number(e.total) || 0,
        ...(e.durationSec !== undefined ? { durationSec: Number(e.durationSec) || 0 } : {}),
        ...(typeof e.label === "string" ? { label: e.label } : {}),
        ...(typeof e.scopeLabel === "string" ? { scopeLabel: e.scopeLabel } : {}),
      }));
  }

  if (typeof obj.lastLessonId === "string" && obj.lastLessonId) {
    base.lastLessonId = obj.lastLessonId;
  }
  if (typeof obj.lastLabId === "string" && obj.lastLabId) {
    base.lastLabId = obj.lastLabId;
  }
  if (typeof obj.lastExamId === "string" && obj.lastExamId) {
    base.lastExamId = obj.lastExamId;
  }

  return base;
}

function readSubjectFromStorage(subjectId: SubjectId): ProgressState {
  if (typeof window === "undefined") return createEmptyProgress();
  try {
    const raw = window.localStorage.getItem(SUBJECT_STORAGE_KEYS[subjectId]);
    if (!raw) return createEmptyProgress();
    return sanitizeProgress(JSON.parse(raw));
  } catch {
    return createEmptyProgress();
  }
}

function writeSubjectToStorage(subjectId: SubjectId, state: ProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SUBJECT_STORAGE_KEYS[subjectId], JSON.stringify(state));
  } catch {
    // ignore storage quota / private mode errors
  }
}

function loadAllFromStorage(): Record<SubjectId, ProgressState> {
  return {
    ct175: readSubjectFromStorage("ct175"),
    ct176: readSubjectFromStorage("ct176"),
    tn012: readSubjectFromStorage("tn012"),
    ct190: readSubjectFromStorage("ct190"),
    ml018: readSubjectFromStorage("ml018"),
  };
}

function normalizeMcq(rec: McqProgressRecord | undefined): NormalizedMcqRecord {
  return {
    mastered: Boolean(rec?.mastered),
    wrong: Number(rec?.wrong) || 0,
    right: Number(rec?.right) || 0,
    starred: Boolean(rec?.starred),
    review: Boolean(rec?.review),
  };
}

const STORAGE_KEY_TO_SUBJECT: Record<string, SubjectId> = Object.fromEntries(
  (Object.entries(SUBJECT_STORAGE_KEYS) as [SubjectId, string][]).map(([id, key]) => [key, id]),
);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progressBySubject, setProgressBySubject] = useState<Record<SubjectId, ProgressState>>(
    () => loadAllFromStorage(),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onStorage = (e: StorageEvent) => {
      if (!e.key) {
        setProgressBySubject(loadAllFromStorage());
        return;
      }
      const subjectId = STORAGE_KEY_TO_SUBJECT[e.key];
      if (!subjectId) return;
      setProgressBySubject((prev) => ({
        ...prev,
        [subjectId]: readSubjectFromStorage(subjectId),
      }));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const updateSubject = useCallback(
    (subjectId: SubjectId, updater: (cur: ProgressState) => ProgressState) => {
      setProgressBySubject((prev) => {
        const nextSubject = updater(prev[subjectId] ?? createEmptyProgress());
        writeSubjectToStorage(subjectId, nextSubject);
        return {
          ...prev,
          [subjectId]: nextSubject,
        };
      });
    },
    [],
  );

  const getProgress = useCallback(
    (subjectId: SubjectId): ProgressState => progressBySubject[subjectId] ?? createEmptyProgress(),
    [progressBySubject],
  );

  const getSubjectSummary = useCallback(
    (subjectId: SubjectId, totalItems = 0): SubjectProgressSummary => {
      const p = progressBySubject[subjectId] ?? createEmptyProgress();
      const mcqMastered = Object.values(p.mcq).filter((r) => Boolean(r?.mastered)).length;
      const qaMastered = Object.values(p.qa).filter((v) => v === "mastered").length;
      const rawMastered = mcqMastered + qaMastered;
      const mastered = totalItems > 0 ? Math.min(totalItems, rawMastered) : rawMastered;
      const examsCount = p.exams.length;
      const bestScore = examsCount
        ? Math.max(...p.exams.map((e) => Number(e.score) || 0))
        : null;
      return {
        mastered,
        total: totalItems,
        mcqMastered,
        qaMastered,
        examsCount,
        bestScore,
      };
    },
    [progressBySubject],
  );

  const getMcqRecord = useCallback(
    (subjectId: SubjectId, itemId: number | string): NormalizedMcqRecord => {
      const p = progressBySubject[subjectId];
      return normalizeMcq(p?.mcq[String(itemId)]);
    },
    [progressBySubject],
  );

  const patchMcqRecord = useCallback(
    (subjectId: SubjectId, itemId: number | string, patch: Partial<McqProgressRecord>) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const existing = normalizeMcq(cur.mcq[key]);
        const next: McqProgressRecord = { ...existing, ...patch };
        if (patch.mastered === true && next.review) next.review = false;
        if (patch.review === true && next.mastered) next.mastered = false;
        return {
          ...cur,
          mcq: {
            ...cur.mcq,
            [key]: next,
          },
        };
      });
    },
    [updateSubject],
  );

  const recordMcqAnswer = useCallback(
    (subjectId: SubjectId, itemId: number | string, isCorrect: boolean) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const existing = normalizeMcq(cur.mcq[key]);
        const next: McqProgressRecord = isCorrect
          ? {
              ...existing,
              right: existing.right + 1,
              mastered: true,
              review: false,
            }
          : {
              ...existing,
              wrong: existing.wrong + 1,
              mastered: false,
            };
        return {
          ...cur,
          mcq: {
            ...cur.mcq,
            [key]: next,
          },
        };
      });
    },
    [updateSubject],
  );

  const toggleMcqStar = useCallback(
    (subjectId: SubjectId, itemId: number | string) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const existing = normalizeMcq(cur.mcq[key]);
        return {
          ...cur,
          mcq: {
            ...cur.mcq,
            [key]: { ...existing, starred: !existing.starred },
          },
        };
      });
    },
    [updateSubject],
  );

  const toggleMcqMastered = useCallback(
    (subjectId: SubjectId, itemId: number | string) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const existing = normalizeMcq(cur.mcq[key]);
        const nextMastered = !existing.mastered;
        return {
          ...cur,
          mcq: {
            ...cur.mcq,
            [key]: {
              ...existing,
              mastered: nextMastered,
              ...(nextMastered ? { review: false } : {}),
            },
          },
        };
      });
    },
    [updateSubject],
  );

  const getQaStatus = useCallback(
    (subjectId: SubjectId, itemId: number | string): string | null => {
      const val = progressBySubject[subjectId]?.qa[String(itemId)];
      return typeof val === "string" ? val : null;
    },
    [progressBySubject],
  );

  const isQaMastered = useCallback(
    (subjectId: SubjectId, itemId: number | string): boolean =>
      progressBySubject[subjectId]?.qa[String(itemId)] === "mastered",
    [progressBySubject],
  );

  const setQaStatus = useCallback(
    (
      subjectId: SubjectId,
      itemId: number | string,
      status: "mastered" | "review" | null,
    ) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const nextQa = { ...cur.qa };
        if (status === null) {
          delete nextQa[key];
        } else {
          nextQa[key] = status;
        }
        return { ...cur, qa: nextQa };
      });
    },
    [updateSubject],
  );

  const toggleQaMastered = useCallback(
    (subjectId: SubjectId, itemId: number | string) => {
      const key = String(itemId);
      updateSubject(subjectId, (cur) => {
        const nextQa = { ...cur.qa };
        if (nextQa[key] === "mastered") {
          delete nextQa[key];
        } else {
          nextQa[key] = "mastered";
        }
        return { ...cur, qa: nextQa };
      });
    },
    [updateSubject],
  );

  const isLabChecked = useCallback(
    (subjectId: SubjectId, exerciseId: string): boolean =>
      Boolean(progressBySubject[subjectId]?.labChecks[exerciseId]),
    [progressBySubject],
  );

  const setLabCheck = useCallback(
    (subjectId: SubjectId, exerciseId: string, checked: boolean) => {
      updateSubject(subjectId, (cur) => ({
        ...cur,
        labChecks: {
          ...cur.labChecks,
          [exerciseId]: checked,
        },
      }));
    },
    [updateSubject],
  );

  const toggleLabCheck = useCallback(
    (subjectId: SubjectId, exerciseId: string) => {
      updateSubject(subjectId, (cur) => ({
        ...cur,
        labChecks: {
          ...cur.labChecks,
          [exerciseId]: !cur.labChecks[exerciseId],
        },
      }));
    },
    [updateSubject],
  );

  const getExamRubric = useCallback(
    (subjectId: SubjectId, examId: string): Record<string, boolean> =>
      progressBySubject[subjectId]?.rubrics[examId] ?? {},
    [progressBySubject],
  );

  const setRubricItem = useCallback(
    (subjectId: SubjectId, examId: string, rubricItemId: string, checked: boolean) => {
      updateSubject(subjectId, (cur) => ({
        ...cur,
        rubrics: {
          ...cur.rubrics,
          [examId]: {
            ...(cur.rubrics[examId] ?? {}),
            [rubricItemId]: checked,
          },
        },
      }));
    },
    [updateSubject],
  );

  const toggleRubricItem = useCallback(
    (subjectId: SubjectId, examId: string, rubricItemId: string) => {
      updateSubject(subjectId, (cur) => {
        const examMap = cur.rubrics[examId] ?? {};
        return {
          ...cur,
          rubrics: {
            ...cur.rubrics,
            [examId]: {
              ...examMap,
              [rubricItemId]: !examMap[rubricItemId],
            },
          },
        };
      });
    },
    [updateSubject],
  );

  const addExamRecord = useCallback(
    (
      subjectId: SubjectId,
      record: Omit<ExamHistoryRecord, "date"> & { date?: string },
    ) => {
      const entry: ExamHistoryRecord = {
        ...record,
        date: record.date ?? new Date().toISOString(),
      };
      updateSubject(subjectId, (cur) => ({
        ...cur,
        exams: [entry, ...cur.exams].slice(0, 50),
      }));
    },
    [updateSubject],
  );

  const setLastViewed = useCallback(
    (
      subjectId: SubjectId,
      patch: { lastLessonId?: string; lastLabId?: string; lastExamId?: string },
    ) => {
      updateSubject(subjectId, (cur) => ({
        ...cur,
        ...(patch.lastLessonId !== undefined ? { lastLessonId: patch.lastLessonId } : {}),
        ...(patch.lastLabId !== undefined ? { lastLabId: patch.lastLabId } : {}),
        ...(patch.lastExamId !== undefined ? { lastExamId: patch.lastExamId } : {}),
      }));
    },
    [updateSubject],
  );

  const exportSubjectJson = useCallback(
    (subjectId: SubjectId): string => {
      const data = progressBySubject[subjectId] ?? createEmptyProgress();
      return JSON.stringify(
        {
          version: 2,
          exportedAt: new Date().toISOString(),
          subjectId,
          storageKey: SUBJECT_STORAGE_KEYS[subjectId],
          data,
        },
        null,
        2,
      );
    },
    [progressBySubject],
  );

  const importSubjectJson = useCallback(
    (subjectId: SubjectId, jsonText: string): { ok: boolean; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== "object") {
          return { ok: false, error: "File JSON không hợp lệ." };
        }
        const obj = parsed as Record<string, unknown>;
        let candidate: unknown = obj;
        if (obj.data && typeof obj.data === "object") {
          candidate = obj.data;
        } else if (
          obj.subjects &&
          typeof obj.subjects === "object" &&
          subjectId in (obj.subjects as Record<string, unknown>)
        ) {
          candidate = (obj.subjects as Record<string, unknown>)[subjectId];
        }
        const sanitized = sanitizeProgress(candidate);
        updateSubject(subjectId, () => sanitized);
        return { ok: true };
      } catch {
        return { ok: false, error: "Không thể đọc JSON tiến độ." };
      }
    },
    [updateSubject],
  );

  const resetSubjectProgress = useCallback(
    (subjectId: SubjectId) => {
      updateSubject(subjectId, () => createEmptyProgress());
    },
    [updateSubject],
  );

  const exportAllJson = useCallback((): string => {
    return JSON.stringify(
      {
        version: 2,
        exportedAt: new Date().toISOString(),
        subjects: progressBySubject,
      },
      null,
      2,
    );
  }, [progressBySubject]);

  const importAllJson = useCallback(
    (jsonText: string): { ok: boolean; importedSubjects: SubjectId[]; error?: string } => {
      try {
        const parsed: unknown = JSON.parse(jsonText);
        if (!parsed || typeof parsed !== "object") {
          return { ok: false, importedSubjects: [], error: "File JSON không hợp lệ." };
        }
        const obj = parsed as Record<string, unknown>;
        const imported: SubjectId[] = [];

        if (obj.subjects && typeof obj.subjects === "object") {
          const map = obj.subjects as Record<string, unknown>;
          setProgressBySubject((prev) => {
            const next = { ...prev };
            for (const sid of ALL_SUBJECT_IDS) {
              const raw = map[sid] ?? map[SUBJECT_STORAGE_KEYS[sid]];
              if (raw && typeof raw === "object") {
                const sanitized = sanitizeProgress(raw);
                next[sid] = sanitized;
                writeSubjectToStorage(sid, sanitized);
                imported.push(sid);
              }
            }
            return next;
          });
          if (!imported.length) {
            return {
              ok: false,
              importedSubjects: [],
              error: "Không tìm thấy dữ liệu môn học hợp lệ trong file.",
            };
          }
          return { ok: true, importedSubjects: imported };
        }

        if (
          typeof obj.subjectId === "string" &&
          ALL_SUBJECT_IDS.includes(obj.subjectId as SubjectId) &&
          obj.data &&
          typeof obj.data === "object"
        ) {
          const sid = obj.subjectId as SubjectId;
          const sanitized = sanitizeProgress(obj.data);
          updateSubject(sid, () => sanitized);
          return { ok: true, importedSubjects: [sid] };
        }

        return {
          ok: false,
          importedSubjects: [],
          error: "Định dạng sao lưu không khớp UniTU.",
        };
      } catch {
        return { ok: false, importedSubjects: [], error: "Không thể đọc JSON sao lưu." };
      }
    },
    [updateSubject],
  );

  const resetAllProgress = useCallback(() => {
    const emptyAll: Record<SubjectId, ProgressState> = {
      ct175: createEmptyProgress(),
      ct176: createEmptyProgress(),
      tn012: createEmptyProgress(),
      ct190: createEmptyProgress(),
      ml018: createEmptyProgress(),
    };
    for (const sid of ALL_SUBJECT_IDS) {
      writeSubjectToStorage(sid, emptyAll[sid]);
    }
    setProgressBySubject(emptyAll);
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progressBySubject,
      getProgress,
      getSubjectSummary,
      getMcqRecord,
      recordMcqAnswer,
      patchMcqRecord,
      toggleMcqStar,
      toggleMcqMastered,
      getQaStatus,
      isQaMastered,
      setQaStatus,
      toggleQaMastered,
      isLabChecked,
      setLabCheck,
      toggleLabCheck,
      getExamRubric,
      setRubricItem,
      toggleRubricItem,
      addExamRecord,
      setLastViewed,
      exportSubjectJson,
      importSubjectJson,
      resetSubjectProgress,
      exportAllJson,
      importAllJson,
      resetAllProgress,
    }),
    [
      progressBySubject,
      getProgress,
      getSubjectSummary,
      getMcqRecord,
      recordMcqAnswer,
      patchMcqRecord,
      toggleMcqStar,
      toggleMcqMastered,
      getQaStatus,
      isQaMastered,
      setQaStatus,
      toggleQaMastered,
      isLabChecked,
      setLabCheck,
      toggleLabCheck,
      getExamRubric,
      setRubricItem,
      toggleRubricItem,
      addExamRecord,
      setLastViewed,
      exportSubjectJson,
      importSubjectJson,
      resetSubjectProgress,
      exportAllJson,
      importAllJson,
      resetAllProgress,
    ],
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used inside <ProgressProvider>");
  }
  return ctx;
}
