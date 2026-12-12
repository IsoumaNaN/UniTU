import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { basicSetup, EditorView } from "codemirror";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { keymap, type ViewUpdate } from "@codemirror/view";
import { cpp } from "@codemirror/lang-cpp";
import { oneDark } from "@codemirror/theme-one-dark";
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  FileOutput,
  FlaskConical,
  Loader2,
  Play,
  RotateCcw,
  Square,
  Terminal,
  Trash2,
  XCircle,
} from "lucide-react";
import type { LabTestCase } from "@/types/study";
import { useTheme } from "@/store/themeStore";
import {
  cancelCRun,
  gradeCProgram,
  runCProgram,
  type CGradeResult,
  type CRunResult,
  type CRunnerStatusEvent,
} from "@/lib/cRunner";
import { normalizeVfsPath } from "@/lib/wasiExec";
import { C_PLAYGROUND_SAMPLES } from "./samples";
import { VirtualFileTabs } from "./VirtualFileTabs";
import { TestGraderPanel } from "./TestGraderPanel";

export interface CPlaygroundProps {
  initialCode?: string;
  initialStdin?: string;
  initialFiles?: Record<string, string>;
  exerciseTitle?: string;
  exerciseSpec?: string;
  testCases?: LabTestCase[];
  storageId?: string;
}

interface PersistedWorkspace {
  files: Record<string, string>;
  stdin: string;
  activeFile: string;
}

type ConsoleTab = "output" | "tests";

const STORAGE_PREFIX = "unitu_c_ide_v1:";

const lightEditorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "var(--code-bg)",
      color: "var(--text)",
      fontSize: "13.5px",
      fontFamily: "var(--font-mono)",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      lineHeight: "1.6",
      overflow: "auto",
    },
    ".cm-content": {
      caretColor: "var(--brand)",
      padding: "10px 0",
    },
    ".cm-gutters": {
      backgroundColor: "var(--code-head)",
      color: "var(--text-muted)",
      borderRight: "1px solid var(--border)",
    },
    ".cm-activeLine": {
      backgroundColor: "color-mix(in srgb, var(--brand) 6%, transparent)",
    },
    ".cm-activeLineGutter": {
      backgroundColor: "color-mix(in srgb, var(--brand) 10%, var(--code-head))",
      color: "var(--text)",
    },
    "&.cm-focused .cm-selectionBackground, ::selection": {
      backgroundColor: "color-mix(in srgb, var(--brand) 22%, transparent)",
    },
  },
  { dark: false },
);

const darkEditorOverrideTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "var(--code-bg)",
      fontSize: "13.5px",
      fontFamily: "var(--font-mono)",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      lineHeight: "1.6",
      overflow: "auto",
    },
    ".cm-content": {
      padding: "10px 0",
    },
    ".cm-gutters": {
      backgroundColor: "var(--code-head)",
      borderRight: "1px solid var(--border)",
    },
  },
  { dark: true },
);

function isCSourceOrHeader(filename: string): boolean {
  const lower = filename.toLowerCase();
  return lower.endsWith(".c") || lower.endsWith(".h");
}

function buildBaselineWorkspace(
  initialCode?: string,
  initialStdin?: string,
  initialFiles?: Record<string, string>,
): { files: Record<string, string>; stdin: string } {
  const hasCustomInit =
    initialCode !== undefined ||
    (initialFiles !== undefined && Object.keys(initialFiles).length > 0);

  if (hasCustomInit) {
    const files: Record<string, string> = {};
    if (initialFiles) {
      for (const [k, v] of Object.entries(initialFiles)) {
        const norm = normalizeVfsPath(k);
        if (norm) files[norm] = v;
      }
    }
    if (initialCode !== undefined) {
      files["main.c"] = initialCode;
    } else if (files["main.c"] === undefined) {
      files["main.c"] = C_PLAYGROUND_SAMPLES[0].files["main.c"];
    }
    return {
      files,
      stdin: initialStdin ?? "",
    };
  }

  return {
    files: { ...C_PLAYGROUND_SAMPLES[0].files },
    stdin: initialStdin ?? C_PLAYGROUND_SAMPLES[0].stdin,
  };
}

function readPersistedWorkspace(storageKey: string): PersistedWorkspace | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedWorkspace>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.files ||
      typeof parsed.files !== "object"
    ) {
      return null;
    }
    const cleanFiles: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed.files)) {
      const norm = normalizeVfsPath(k);
      if (norm && typeof v === "string") {
        cleanFiles[norm] = v;
      }
    }
    if (Object.keys(cleanFiles).length === 0) return null;
    const activeFile =
      typeof parsed.activeFile === "string" && cleanFiles[parsed.activeFile] !== undefined
        ? parsed.activeFile
        : cleanFiles["main.c"] !== undefined
          ? "main.c"
          : Object.keys(cleanFiles)[0];
    return {
      files: cleanFiles,
      stdin: typeof parsed.stdin === "string" ? parsed.stdin : "",
      activeFile,
    };
  } catch {
    return null;
  }
}

function writePersistedWorkspace(
  storageKey: string,
  data: PersistedWorkspace,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(data));
  } catch {
    // ignore quota / private mode errors
  }
}

function renderFormattedSpec(text: string): React.ReactNode {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
    return (
      <p key={lineIdx} className="m-0 leading-relaxed">
        {parts.map((part, i) => {
          if (part.startsWith("`") && part.endsWith("`") && part.length >= 2) {
            return (
              <code key={i} className="font-mono text-[0.84em]">
                {part.slice(1, -1)}
              </code>
            );
          }
          if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
            return <strong key={i}>{part.slice(2, -2)}</strong>;
          }
          return <React.Fragment key={i}>{part}</React.Fragment>;
        })}
      </p>
    );
  });
}

export function CPlayground({
  initialCode,
  initialStdin,
  initialFiles,
  exerciseTitle,
  exerciseSpec,
  testCases,
  storageId,
}: CPlaygroundProps): React.JSX.Element {
  const { resolvedTheme } = useTheme();
  const effectiveStorageId = storageId?.trim() || "sandbox";
  const storageKey = `${STORAGE_PREFIX}${effectiveStorageId}`;

  const initialFilesSignature = useMemo(
    () => JSON.stringify(initialFiles ?? {}),
    [initialFiles],
  );

  const baseline = useMemo(
    () => buildBaselineWorkspace(initialCode, initialStdin, initialFiles),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [initialCode, initialStdin, initialFilesSignature],
  );

  const initialRestored = useMemo(() => {
    const saved = readPersistedWorkspace(storageKey);
    if (saved) return saved;
    return {
      files: { ...baseline.files },
      stdin: baseline.stdin,
      activeFile:
        baseline.files["main.c"] !== undefined
          ? "main.c"
          : Object.keys(baseline.files)[0] ?? "main.c",
    };
  }, [storageKey, baseline]);

  const [files, setFiles] = useState<Record<string, string>>(initialRestored.files);
  const [stdin, setStdin] = useState<string>(initialRestored.stdin);
  const [activeFile, setActiveFile] = useState<string>(initialRestored.activeFile);
  const [selectedSampleId, setSelectedSampleId] = useState<string>(() => {
    const isCustom =
      initialCode !== undefined ||
      (initialFiles !== undefined && Object.keys(initialFiles).length > 0);
    return isCustom ? "" : C_PLAYGROUND_SAMPLES[0].id;
  });
  const [sampleTestCases, setSampleTestCases] = useState<LabTestCase[]>(() => {
    const isCustom =
      initialCode !== undefined ||
      (initialFiles !== undefined && Object.keys(initialFiles).length > 0);
    return isCustom ? [] : C_PLAYGROUND_SAMPLES[0].testCases;
  });

  const [highlightedFiles, setHighlightedFiles] = useState<
    Record<string, "created" | "modified">
  >({});
  const [isRunning, setIsRunning] = useState(false);
  const [status, setStatus] = useState<CRunnerStatusEvent | null>(null);
  const [runResult, setRunResult] = useState<CRunResult | null>(null);
  const [gradeResult, setGradeResult] = useState<CGradeResult | null>(null);
  const [consoleTab, setConsoleTab] = useState<ConsoleTab>("output");
  const [specExpanded, setSpecExpanded] = useState(true);
  const [copiedStdout, setCopiedStdout] = useState(false);
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 });

  const selectedSample = useMemo(
    () =>
      selectedSampleId
        ? C_PLAYGROUND_SAMPLES.find((s) => s.id === selectedSampleId) ?? null
        : null,
    [selectedSampleId],
  );

  const bannerTitle = selectedSample ? selectedSample.label : exerciseTitle;
  const bannerSpec = selectedSample ? selectedSample.description : exerciseSpec;
  const hasLabExercise = Boolean(exerciseTitle || exerciseSpec);

  const activeTestCases: LabTestCase[] = useMemo(() => {
    if (testCases && testCases.length > 0 && selectedSampleId === "") {
      return testCases;
    }
    if (selectedSampleId !== "") {
      return sampleTestCases;
    }
    return testCases ?? [];
  }, [testCases, selectedSampleId, sampleTestCases]);

  // Synchronize workspace when switching exercises (storageId / initialCode changes)
  const prevInitKeyRef = useRef<string>(
    `${storageKey}::${initialCode ?? ""}::${initialStdin ?? ""}::${initialFilesSignature}`,
  );
  useEffect(() => {
    const nextKey = `${storageKey}::${initialCode ?? ""}::${initialStdin ?? ""}::${initialFilesSignature}`;
    if (prevInitKeyRef.current === nextKey) return;
    prevInitKeyRef.current = nextKey;

    const saved = readPersistedWorkspace(storageKey);
    if (saved) {
      setFiles(saved.files);
      setStdin(saved.stdin);
      setActiveFile(saved.activeFile);
    } else {
      setFiles({ ...baseline.files });
      setStdin(baseline.stdin);
      setActiveFile(
        baseline.files["main.c"] !== undefined
          ? "main.c"
          : Object.keys(baseline.files)[0] ?? "main.c",
      );
    }

    const isCustom =
      initialCode !== undefined ||
      (initialFiles !== undefined && Object.keys(initialFiles).length > 0);
    setSelectedSampleId(isCustom ? "" : C_PLAYGROUND_SAMPLES[0].id);
    setSampleTestCases(isCustom ? [] : C_PLAYGROUND_SAMPLES[0].testCases);
    setHighlightedFiles({});
    setRunResult(null);
    setGradeResult(null);
    setConsoleTab("output");
  }, [storageKey, baseline, initialCode, initialStdin, initialFiles, initialFilesSignature]);

  // Auto-save workspace to localStorage (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      writePersistedWorkspace(storageKey, { files, stdin, activeFile });
    }, 250);
    return () => clearTimeout(timer);
  }, [storageKey, files, stdin, activeFile]);

  // Refs for stable CodeMirror callbacks
  const editorHostRef = useRef<HTMLDivElement | null>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef<Compartment>(new Compartment());
  const langCompartmentRef = useRef<Compartment>(new Compartment());
  const activeFileRef = useRef<string>(activeFile);
  const filesRef = useRef<Record<string, string>>(files);
  const stdinRef = useRef<string>(stdin);
  const isRunningRef = useRef<boolean>(isRunning);
  const suppressChangeRef = useRef<boolean>(false);
  const runHandlerRef = useRef<() => void>(() => {});

  activeFileRef.current = activeFile;
  filesRef.current = files;
  stdinRef.current = stdin;
  isRunningRef.current = isRunning;

  const handleRun = useCallback(async () => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    setIsRunning(true);
    setConsoleTab("output");
    setStatus({
      phase: "compiling",
      message: "Đang chuẩn bị biên dịch C...",
    });

    const snapshotFiles = { ...filesRef.current };
    const snapshotStdin = stdinRef.current;

    const result = await runCProgram(snapshotFiles, snapshotStdin, {
      onStatus: (evt) => setStatus(evt),
    });

    isRunningRef.current = false;
    setIsRunning(false);
    setStatus(null);
    setRunResult(result);

    if (result.stage === "run" && result.changedFiles.length > 0) {
      const nextHighlights: Record<string, "created" | "modified"> = {};
      for (const name of result.createdFiles) nextHighlights[name] = "created";
      for (const name of result.modifiedFiles) nextHighlights[name] = "modified";

      setFiles((prev) => {
        const merged = { ...prev };
        for (const name of result.changedFiles) {
          if (result.updatedFiles[name] !== undefined) {
            merged[name] = result.updatedFiles[name];
          }
        }
        return merged;
      });
      setHighlightedFiles(nextHighlights);
    } else if (result.stage === "run") {
      setHighlightedFiles({});
    }
  }, []);

  const handleGrade = useCallback(async () => {
    if (isRunningRef.current || activeTestCases.length === 0) return;
    isRunningRef.current = true;
    setIsRunning(true);
    setConsoleTab("tests");
    setStatus({
      phase: "compiling",
      message: `Đang biên dịch 1 lần cho ${activeTestCases.length} test case...`,
    });

    const snapshotFiles = { ...filesRef.current };
    const result = await gradeCProgram(snapshotFiles, activeTestCases, {
      onStatus: (evt) => setStatus(evt),
    });

    isRunningRef.current = false;
    setIsRunning(false);
    setStatus(null);
    setGradeResult(result);
  }, [activeTestCases]);

  const handleCancel = useCallback(() => {
    cancelCRun();
    isRunningRef.current = false;
    setIsRunning(false);
    setStatus(null);
  }, []);

  runHandlerRef.current = () => {
    void handleRun();
  };

  // Mount CodeMirror 6 once
  useEffect(() => {
    const host = editorHostRef.current;
    if (!host) return;

    const themeComp = themeCompartmentRef.current;
    const langComp = langCompartmentRef.current;
    const initialDoc = filesRef.current[activeFileRef.current] ?? "";

    const runShortcut = Prec.highest(
      keymap.of([
        {
          key: "Mod-Enter",
          run: () => {
            runHandlerRef.current();
            return true;
          },
        },
      ]),
    );

    const updateListener = EditorView.updateListener.of((update: ViewUpdate) => {
      if (update.selectionSet || update.docChanged) {
        const head = update.state.selection.main.head;
        const line = update.state.doc.lineAt(head);
        setCursorInfo({ line: line.number, col: head - line.from + 1 });
      }
      if (update.docChanged && !suppressChangeRef.current) {
        const nextText = update.state.doc.toString();
        const currentFile = activeFileRef.current;
        setFiles((prev) => {
          if (prev[currentFile] === nextText) return prev;
          return { ...prev, [currentFile]: nextText };
        });
        setHighlightedFiles((prev) => {
          if (!prev[currentFile]) return prev;
          const next = { ...prev };
          delete next[currentFile];
          return next;
        });
      }
    });

    const state = EditorState.create({
      doc: initialDoc,
      extensions: [
        runShortcut,
        basicSetup,
        langComp.of(isCSourceOrHeader(activeFileRef.current) ? cpp() : []),
        themeComp.of(
          resolvedTheme === "dark"
            ? [oneDark, darkEditorOverrideTheme]
            : lightEditorTheme,
        ),
        EditorView.lineWrapping,
        updateListener,
      ],
    });

    const view = new EditorView({
      state,
      parent: host,
    });
    editorViewRef.current = view;

    return () => {
      view.destroy();
      editorViewRef.current = null;
    };
    // Mount once; theme, language, and doc updates are dispatched via transactions below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Reconfigure CodeMirror Light/Dark theme live when resolvedTheme changes
  useEffect(() => {
    const view = editorViewRef.current;
    if (!view) return;
    view.dispatch({
      effects: themeCompartmentRef.current.reconfigure(
        resolvedTheme === "dark"
          ? [oneDark, darkEditorOverrideTheme]
          : lightEditorTheme,
      ),
    });
  }, [resolvedTheme]);

  // Sync CodeMirror document and syntax mode when activeFile or external file content changes
  const activeContent = files[activeFile] ?? "";
  useEffect(() => {
    const view = editorViewRef.current;
    if (!view) return;

    const currentDoc = view.state.doc.toString();
    const langEffect = langCompartmentRef.current.reconfigure(
      isCSourceOrHeader(activeFile) ? cpp() : [],
    );

    if (currentDoc !== activeContent) {
      suppressChangeRef.current = true;
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: activeContent },
        effects: langEffect,
      });
      suppressChangeRef.current = false;
    } else {
      view.dispatch({ effects: langEffect });
    }
  }, [activeFile, activeContent]);

  // Virtual File actions
  const handleAddFile = useCallback(
    (rawName: string, initialContent = ""): string | null => {
      const normalized = normalizeVfsPath(rawName);
      if (!normalized) {
        return "Tên tệp không hợp lệ (không dùng ký tự đặc biệt, '..' hoặc 'main.wasm').";
      }
      if (filesRef.current[normalized] !== undefined) {
        return `Tệp "${normalized}" đã tồn tại trong không gian làm việc.`;
      }
      setFiles((prev) => ({ ...prev, [normalized]: initialContent }));
      setActiveFile(normalized);
      return null;
    },
    [],
  );

  const handleDeleteFile = useCallback((filename: string) => {
    if (filename === "main.c") return;
    setFiles((prev) => {
      const next = { ...prev };
      delete next[filename];
      return next;
    });
    setHighlightedFiles((prev) => {
      if (!prev[filename]) return prev;
      const next = { ...prev };
      delete next[filename];
      return next;
    });
    setActiveFile((prevActive) => (prevActive === filename ? "main.c" : prevActive));
  }, []);

  const handleUploadFiles = useCallback((uploaded: Record<string, string>) => {
    let firstValid: string | null = null;
    setFiles((prev) => {
      const next = { ...prev };
      for (const [rawName, content] of Object.entries(uploaded)) {
        const norm = normalizeVfsPath(rawName);
        if (!norm) continue;
        next[norm] = content;
        if (!firstValid) firstValid = norm;
      }
      return next;
    });
    if (firstValid) {
      setActiveFile(firstValid);
    }
  }, []);

  const handleDownloadActiveFile = useCallback(() => {
    const content = filesRef.current[activeFileRef.current] ?? "";
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = activeFileRef.current;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const handleSelectSample = useCallback((sampleId: string) => {
    if (!sampleId) return;
    const preset = C_PLAYGROUND_SAMPLES.find((s) => s.id === sampleId);
    if (!preset) return;
    setSelectedSampleId(preset.id);
    setFiles({ ...preset.files });
    setStdin(preset.stdin);
    setActiveFile("main.c");
    setSampleTestCases(preset.testCases);
    setHighlightedFiles({});
    setRunResult(null);
    setGradeResult(null);
    setConsoleTab("output");
  }, []);

  const handleResetWorkspace = useCallback(() => {
    try {
      window.localStorage.removeItem(storageKey);
    } catch {
      // ignore
    }
    setFiles({ ...baseline.files });
    setStdin(baseline.stdin);
    setActiveFile(
      baseline.files["main.c"] !== undefined
        ? "main.c"
        : Object.keys(baseline.files)[0] ?? "main.c",
    );
    const isCustom =
      initialCode !== undefined ||
      (initialFiles !== undefined && Object.keys(initialFiles).length > 0);
    setSelectedSampleId(isCustom ? "" : C_PLAYGROUND_SAMPLES[0].id);
    setSampleTestCases(isCustom ? [] : C_PLAYGROUND_SAMPLES[0].testCases);
    setHighlightedFiles({});
    setRunResult(null);
    setGradeResult(null);
  }, [storageKey, baseline, initialCode, initialFiles]);

  const handleLoadTestToSandbox = useCallback((tc: LabTestCase) => {
    setStdin(tc.stdin ?? "");
    if (tc.files && Object.keys(tc.files).length > 0) {
      setFiles((prev) => {
        const next = { ...prev };
        for (const [k, v] of Object.entries(tc.files ?? {})) {
          const norm = normalizeVfsPath(k);
          if (norm) next[norm] = v;
        }
        return next;
      });
    }
    setConsoleTab("output");
  }, []);

  const handleCopyStdout = useCallback(async () => {
    if (!runResult?.stdout) return;
    try {
      await navigator.clipboard.writeText(runResult.stdout);
      setCopiedStdout(true);
      setTimeout(() => setCopiedStdout(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  }, [runResult]);

  const activeFileBytes = useMemo(
    () => new TextEncoder().encode(activeContent).byteLength,
    [activeContent],
  );

  return (
    <div
      className="flex flex-col gap-3"
      onKeyDown={(e) => {
        if (e.defaultPrevented) return;
        if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
          e.preventDefault();
          void handleRun();
        }
      }}
    >
      {/* Optional Exercise / Active Sample Prompt Banner */}
      {(bannerTitle || bannerSpec) && (
        <div className="rounded-[var(--radius-md)] border border-border bg-surface">
          <div className="flex items-center justify-between gap-2 px-4 py-2.5">
            <button
              type="button"
              onClick={() => setSpecExpanded((v) => !v)}
              className="flex min-w-0 flex-1 items-center gap-2 text-left hover:opacity-85 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 shrink-0 text-brand" />
              <span className="truncate text-sm font-semibold text-ink">
                {bannerTitle || "Đề bài thực hành C"}
              </span>
              {activeTestCases.length > 0 && (
                <span className="tag tag-primary shrink-0">
                  {activeTestCases.length} test tự chấm
                </span>
              )}
              {specExpanded ? (
                <ChevronUp className="ml-auto h-4 w-4 shrink-0 text-muted" />
              ) : (
                <ChevronDown className="ml-auto h-4 w-4 shrink-0 text-muted" />
              )}
            </button>
            {selectedSample && hasLabExercise && (
              <button
                type="button"
                onClick={handleResetWorkspace}
                disabled={isRunning}
                className="btn btn-sm btn-ghost shrink-0 text-xs text-brand"
                title="Quay lại đề bài thực hành gốc"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Về đề bài gốc</span>
              </button>
            )}
          </div>
          {specExpanded && bannerSpec && (
            <div className="flex flex-col gap-1.5 border-t border-border bg-surface-alt/35 px-4 py-3 text-sm text-ink">
              {renderFormattedSpec(bannerSpec)}
            </div>
          )}
        </div>
      )}

      {/* Top IDE Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-md)] border border-border bg-surface px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="c-ide-sample-select" className="sr-only">
            Chọn bài mẫu C CT175
          </label>
          <select
            id="c-ide-sample-select"
            value={selectedSampleId}
            onChange={(e) => handleSelectSample(e.target.value)}
            disabled={isRunning}
            className="max-w-[280px] rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 py-1.5 text-xs font-medium text-ink cursor-pointer"
          >
            <option value="" disabled>
              — Chọn mẫu C nhanh (CT175) —
            </option>
            {C_PLAYGROUND_SAMPLES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleResetWorkspace}
            disabled={isRunning}
            className="btn btn-sm btn-secondary"
            title="Khôi phục mã nguồn và tệp về trạng thái ban đầu"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Khôi phục</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isRunning ? (
            <button
              type="button"
              onClick={handleCancel}
              className="btn btn-sm btn-danger"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>Dừng ngay</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleRun()}
              className="btn btn-sm btn-primary"
              title="Biên dịch và chạy chương trình (Ctrl+Enter)"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Chạy code</span>
              <kbd className="hidden border-white/25 bg-white/15 text-[0.68rem] text-current sm:inline-block">
                Ctrl+↵
              </kbd>
            </button>
          )}

          {activeTestCases.length > 0 && (
            <button
              type="button"
              onClick={() => void handleGrade()}
              disabled={isRunning}
              className="btn btn-sm btn-brand"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>Chấm test ({activeTestCases.length} test)</span>
            </button>
          )}
        </div>
      </div>

      {/* Live Compiler / Execution Status Bar */}
      {status && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-1.5 rounded-[var(--radius-sm)] border border-brand/30 bg-brand-soft px-3 py-2 text-xs text-ink"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 font-medium">
              <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-brand" />
              <span>{status.message}</span>
            </div>
            {status.phase === "loading-compiler" && status.progress !== undefined && (
              <span className="font-mono text-[0.72rem] font-semibold text-brand">
                {status.progress}%
              </span>
            )}
          </div>
          {status.phase === "loading-compiler" && status.progress !== undefined && (
            <progress value={status.progress} max={100} />
          )}
        </div>
      )}

      {/* Main Split Workspace: Editor (Left) + Stdin & Console/Grader (Right) */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        {/* Left: Virtual File Tabs + CodeMirror 6 Editor */}
        <div className="flex min-h-[460px] flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
          <VirtualFileTabs
            files={files}
            activeFile={activeFile}
            highlightedFiles={highlightedFiles}
            onSelectFile={setActiveFile}
            onAddFile={handleAddFile}
            onDeleteFile={handleDeleteFile}
            onUploadFiles={handleUploadFiles}
            onDownloadActiveFile={handleDownloadActiveFile}
          />

          <div
            ref={editorHostRef}
            className="min-h-[380px] flex-1 overflow-hidden"
            aria-label={`Trình soạn thảo mã nguồn ${activeFile}`}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[var(--code-head)] px-3 py-1.5 text-[0.72rem] text-muted">
            <div className="flex items-center gap-2 font-mono">
              <span className="font-semibold text-ink">{activeFile}</span>
              <span>·</span>
              <span>
                Ln {cursorInfo.line}, Col {cursorInfo.col}
              </span>
              <span>·</span>
              <span>{activeFileBytes} B</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span>Clang C17 · WASI VFS · Tự động lưu</span>
            </div>
          </div>
        </div>

        {/* Right: stdin + Output Console / Auto-Grader */}
        <div className="flex flex-col gap-3">
          {/* stdin Pane */}
          <div className="flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
            <div className="flex items-center justify-between border-b border-border bg-[var(--code-head)] px-3 py-1.5">
              <label
                htmlFor="c-ide-stdin"
                className="flex items-center gap-1.5 font-mono text-xs font-semibold text-ink"
              >
                <Terminal className="h-3.5 w-3.5 text-brand" />
                <span>stdin (Dữ liệu nhập bàn phím / scanf)</span>
              </label>
              {stdin.length > 0 && (
                <button
                  type="button"
                  onClick={() => setStdin("")}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[0.7rem] text-muted hover:bg-surface-alt hover:text-ink cursor-pointer"
                  title="Xóa dữ liệu stdin"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Xóa</span>
                </button>
              )}
            </div>
            <textarea
              id="c-ide-stdin"
              value={stdin}
              onChange={(e) => setStdin(e.target.value)}
              rows={5}
              spellCheck={false}
              placeholder={"Nhập dữ liệu cho scanf() tại đây...\nVí dụ:\n4 3\n1 2\n1 3\n2 4"}
              className="w-full resize-y border-0 bg-[var(--code-bg)] p-2.5 font-mono text-xs leading-relaxed text-ink focus:outline-none"
            />
          </div>

          {/* Output / Grader Tabbed Panel */}
          <div className="flex min-h-[290px] flex-1 flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface">
            <div
              className="flex items-center justify-between border-b border-border bg-[var(--code-head)] px-2 pt-1.5"
              role="tablist"
              aria-label="Kết quả thực thi và chấm test"
            >
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === "output"}
                  onClick={() => setConsoleTab("output")}
                  className={`flex items-center gap-1.5 rounded-t-[var(--radius-sm)] border-x border-t px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    consoleTab === "output"
                      ? "border-border bg-surface text-ink -mb-px"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  <span>Console / Output</span>
                  {runResult && (
                    <span
                      className={`ml-0.5 h-2 w-2 rounded-full ${
                        runResult.ok
                          ? "bg-ok"
                          : runResult.timedOut
                            ? "bg-warn"
                            : "bg-err"
                      }`}
                    />
                  )}
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={consoleTab === "tests"}
                  onClick={() => setConsoleTab("tests")}
                  className={`flex items-center gap-1.5 rounded-t-[var(--radius-sm)] border-x border-t px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    consoleTab === "tests"
                      ? "border-border bg-surface text-ink -mb-px"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Chấm test</span>
                  {activeTestCases.length > 0 && (
                    <span
                      className={`rounded px-1.5 py-0.25 text-[0.68rem] ${
                        gradeResult && gradeResult.ok
                          ? gradeResult.passedCount === gradeResult.totalCount
                            ? "bg-ok-soft text-ok"
                            : "bg-err-soft text-err"
                          : "bg-surface-alt text-muted"
                      }`}
                    >
                      {gradeResult && gradeResult.ok
                        ? `${gradeResult.passedCount}/${gradeResult.totalCount}`
                        : activeTestCases.length}
                    </span>
                  )}
                </button>
              </div>

              {consoleTab === "output" && runResult?.stdout && (
                <button
                  type="button"
                  onClick={() => void handleCopyStdout()}
                  className="mb-1 inline-flex items-center gap-1 rounded px-2 py-0.5 text-[0.7rem] font-medium text-muted hover:bg-surface hover:text-ink cursor-pointer"
                >
                  {copiedStdout ? (
                    <>
                      <Check className="h-3 w-3 text-ok" />
                      <span className="text-ok">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Chép stdout</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {consoleTab === "output" ? (
              <div className="flex flex-1 flex-col gap-2.5 overflow-auto p-3 text-xs">
                {!runResult ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 py-8 text-center text-muted">
                    <Terminal className="h-7 w-7 opacity-35" />
                    <p className="m-0 font-medium text-ink">
                      Nhấn <strong>Chạy code</strong> (hoặc{" "}
                      <kbd>Ctrl+Enter</kbd>) để biên dịch &amp; chạy
                    </p>
                    <p className="m-0 max-w-xs text-[0.76rem] text-muted">
                      Hỗ trợ đầy đủ <code>scanf</code>/<code>printf</code> và đọc ghi file
                      ảo <code>fopen("dt1.txt", "r")</code>, <code>freopen</code>,{" "}
                      <code>fopen("out.txt", "w")</code>.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Summary Pill Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-surface-alt/65 px-2.5 py-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {runResult.timedOut ? (
                          <span className="tag tag-warn">
                            <Clock className="h-3.5 w-3.5" />
                            Time Limit Exceeded (5s)
                          </span>
                        ) : runResult.cancelled ? (
                          <span className="tag">Đã dừng</span>
                        ) : runResult.stage === "compile" && !runResult.ok ? (
                          <span className="tag tag-err">
                            <XCircle className="h-3.5 w-3.5" />
                            Lỗi biên dịch
                          </span>
                        ) : runResult.ok ? (
                          <span className="tag tag-mastered">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Exit 0
                          </span>
                        ) : (
                          <span className="tag tag-err">
                            <XCircle className="h-3.5 w-3.5" />
                            Exit {runResult.exitCode}
                          </span>
                        )}

                        {runResult.compileTimeMs > 0 && (
                          <span className="font-mono text-[0.72rem] text-muted">
                            Biên dịch: {Math.round(runResult.compileTimeMs)} ms
                          </span>
                        )}
                        {runResult.stage === "run" && (
                          <span className="font-mono text-[0.72rem] text-muted">
                            Chạy: {runResult.durationMs.toFixed(1)} ms
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Runtime Error / Timeout Notice */}
                    {runResult.runtimeError && (
                      <div
                        className={`rounded-[var(--radius-sm)] border p-2.5 font-mono text-xs ${
                          runResult.timedOut
                            ? "border-warn/40 bg-warn-soft text-warn"
                            : "border-err/35 bg-err-soft text-err"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                          <span className="whitespace-pre-wrap">
                            {runResult.runtimeError}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Compiler Diagnostics (Errors or -Wall Warnings) */}
                    {runResult.diagnostics && (
                      <div
                        className={`overflow-hidden rounded-[var(--radius-sm)] border ${
                          runResult.stage === "compile" && !runResult.ok
                            ? "border-err/35 bg-err-soft"
                            : "border-warn/35 bg-warn-soft"
                        }`}
                      >
                        <div
                          className={`border-b px-2.5 py-1 text-[0.72rem] font-semibold ${
                            runResult.stage === "compile" && !runResult.ok
                              ? "border-err/20 text-err"
                              : "border-warn/20 text-warn"
                          }`}
                        >
                          {runResult.stage === "compile" && !runResult.ok
                            ? "Thông báo lỗi biên dịch (Clang)"
                            : "Cảnh báo biên dịch (-Wall)"}
                        </div>
                        <pre
                          className={`m-0 max-h-48 overflow-auto whitespace-pre-wrap p-2.5 font-mono text-[0.76rem] leading-relaxed ${
                            runResult.stage === "compile" && !runResult.ok
                              ? "text-err"
                              : "text-warn"
                          }`}
                        >
                          {runResult.diagnostics}
                        </pre>
                      </div>
                    )}

                    {/* Virtual Files Created/Modified Quick Jump */}
                    {runResult.changedFiles.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-sm)] border border-ok/30 bg-ok-soft px-2.5 py-2">
                        <FileOutput className="h-3.5 w-3.5 shrink-0 text-ok" />
                        <span className="font-medium text-ok">
                          Tệp vừa tạo / ghi trong Virtual FS:
                        </span>
                        {runResult.changedFiles.map((fname) => (
                          <button
                            key={fname}
                            type="button"
                            onClick={() => setActiveFile(fname)}
                            className="inline-flex items-center gap-1 rounded border border-ok/35 bg-surface px-2 py-0.5 font-mono text-[0.74rem] font-semibold text-ok hover:bg-ok hover:text-white cursor-pointer"
                          >
                            {fname}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* stdout Box */}
                    {runResult.stage === "run" && (
                      <div className="flex flex-1 flex-col overflow-hidden rounded-[var(--radius-sm)] border border-border bg-[var(--code-bg)]">
                        <div className="flex items-center justify-between border-b border-border bg-[var(--code-head)] px-2.5 py-1 font-mono text-[0.72rem] text-muted">
                          <span>stdout</span>
                          {runResult.truncated && (
                            <span className="text-warn">
                              (Đã cắt bớt vì vượt quá 2 MiB)
                            </span>
                          )}
                        </div>
                        <pre className="m-0 min-h-[96px] flex-1 overflow-auto whitespace-pre-wrap p-2.5 font-mono text-xs leading-relaxed text-ink">
                          {runResult.stdout.length > 0 ? (
                            runResult.stdout
                          ) : (
                            <span className="italic text-muted">
                              (Chương trình không in gì ra stdout)
                            </span>
                          )}
                        </pre>
                      </div>
                    )}

                    {/* stderr Box */}
                    {runResult.stderr && (
                      <div className="overflow-hidden rounded-[var(--radius-sm)] border border-err/30 bg-err-soft">
                        <div className="border-b border-err/20 px-2.5 py-1 font-mono text-[0.72rem] font-semibold text-err">
                          stderr
                        </div>
                        <pre className="m-0 max-h-36 overflow-auto whitespace-pre-wrap p-2.5 font-mono text-xs text-err">
                          {runResult.stderr}
                        </pre>
                      </div>
                    )}
                  </>
                )}
              </div>
            ) : (
              <div className="flex-1 overflow-auto">
                <TestGraderPanel
                  testCases={activeTestCases}
                  gradeResult={gradeResult}
                  isRunning={isRunning}
                  currentTestIndex={status?.currentTest}
                  onRunGrade={() => void handleGrade()}
                  onLoadTestToSandbox={handleLoadTestToSandbox}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default CPlayground;
