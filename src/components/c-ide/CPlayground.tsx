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
  Maximize2,
  Minimize2,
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
  DEFAULT_COMPILE_MODE,
  gradeCProgram,
  resolveEntryCFile,
  runCProgram,
  type CCompileMode,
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
  lastActiveCFile?: string;
  compileMode?: CCompileMode;
}

type ConsoleTab = "output" | "tests";

const STORAGE_PREFIX = "unitu_c_ide_v1:";

export const NEW_C_FILE_SKELETON =
  "#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}\n";

const NO_LIGATURES_STYLE: React.CSSProperties = {
  fontVariantLigatures: "none",
  fontFeatureSettings: '"liga" 0, "calt" 0',
};

const lightEditorTheme = EditorView.theme(
  {
    "&": {
      backgroundColor: "var(--code-bg)",
      color: "var(--text)",
      fontSize: "14.5px",
      fontFamily: "var(--font-mono)",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      minHeight: "0",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
      lineHeight: "1.65",
      flex: "1 1 auto",
      overflow: "auto",
    },
    ".cm-content": {
      caretColor: "var(--brand)",
      padding: "12px 0",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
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
      fontSize: "14.5px",
      fontFamily: "var(--font-mono)",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
      display: "flex",
      flexDirection: "column",
      flex: "1 1 auto",
      minHeight: "0",
      height: "100%",
    },
    ".cm-scroller": {
      fontFamily: "var(--font-mono)",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
      lineHeight: "1.65",
      flex: "1 1 auto",
      overflow: "auto",
    },
    ".cm-content": {
      padding: "12px 0",
      fontVariantLigatures: "none",
      fontFeatureSettings: '"liga" 0, "calt" 0',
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
    const lastActiveCFile =
      resolveEntryCFile(cleanFiles, parsed.lastActiveCFile, activeFile) ?? "main.c";
    const compileMode: CCompileMode =
      parsed.compileMode === "all" ? "all" : DEFAULT_COMPILE_MODE;
    return {
      files: cleanFiles,
      stdin: typeof parsed.stdin === "string" ? parsed.stdin : "",
      activeFile,
      lastActiveCFile,
      compileMode,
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

  const initialRestored = useMemo<PersistedWorkspace>(() => {
    const saved = readPersistedWorkspace(storageKey);
    if (saved) return saved;
    const defaultActive =
      baseline.files["main.c"] !== undefined
        ? "main.c"
        : Object.keys(baseline.files)[0] ?? "main.c";
    return {
      files: { ...baseline.files },
      stdin: baseline.stdin,
      activeFile: defaultActive,
      lastActiveCFile:
        resolveEntryCFile(baseline.files, defaultActive) ?? "main.c",
      compileMode: DEFAULT_COMPILE_MODE,
    };
  }, [storageKey, baseline]);

  const [files, setFiles] = useState<Record<string, string>>(initialRestored.files);
  const [stdin, setStdin] = useState<string>(initialRestored.stdin);
  const [activeFile, setActiveFile] = useState<string>(initialRestored.activeFile);
  const [lastActiveCFile, setLastActiveCFile] = useState<string>(
    initialRestored.lastActiveCFile ??
      resolveEntryCFile(initialRestored.files, initialRestored.activeFile) ??
      "main.c",
  );
  const [compileMode, setCompileMode] = useState<CCompileMode>(
    initialRestored.compileMode ?? DEFAULT_COMPILE_MODE,
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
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
      setLastActiveCFile(
        saved.lastActiveCFile ??
          resolveEntryCFile(saved.files, saved.activeFile) ??
          "main.c",
      );
      setCompileMode(saved.compileMode ?? DEFAULT_COMPILE_MODE);
    } else {
      const nextActive =
        baseline.files["main.c"] !== undefined
          ? "main.c"
          : Object.keys(baseline.files)[0] ?? "main.c";
      setFiles({ ...baseline.files });
      setStdin(baseline.stdin);
      setActiveFile(nextActive);
      setLastActiveCFile(resolveEntryCFile(baseline.files, nextActive) ?? "main.c");
      setCompileMode(DEFAULT_COMPILE_MODE);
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

  const effectiveEntryFile = useMemo(
    () => resolveEntryCFile(files, activeFile, lastActiveCFile),
    [files, activeFile, lastActiveCFile],
  );

  const cFileCount = useMemo(
    () =>
      Object.keys(files).filter((name) => name.toLowerCase().endsWith(".c")).length,
    [files],
  );

  // Auto-save workspace to localStorage (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      writePersistedWorkspace(storageKey, {
        files,
        stdin,
        activeFile,
        lastActiveCFile: effectiveEntryFile ?? lastActiveCFile,
        compileMode,
      });
    }, 250);
    return () => clearTimeout(timer);
  }, [
    storageKey,
    files,
    stdin,
    activeFile,
    lastActiveCFile,
    effectiveEntryFile,
    compileMode,
  ]);

  // Fullscreen keyboard Esc exit & body scroll lock
  useEffect(() => {
    if (!isFullscreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        setIsFullscreen(false);
      }
    };
    window.addEventListener("keydown", handleEsc);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isFullscreen]);

  // Refs for stable CodeMirror callbacks
  const editorHostRef = useRef<HTMLDivElement | null>(null);
  const editorViewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef<Compartment>(new Compartment());
  const langCompartmentRef = useRef<Compartment>(new Compartment());
  const activeFileRef = useRef<string>(activeFile);
  const filesRef = useRef<Record<string, string>>(files);
  const stdinRef = useRef<string>(stdin);
  const compileModeRef = useRef<CCompileMode>(compileMode);
  const entryFileRef = useRef<string | null>(effectiveEntryFile);
  const isRunningRef = useRef<boolean>(isRunning);
  const suppressChangeRef = useRef<boolean>(false);
  const runHandlerRef = useRef<() => void>(() => {});

  activeFileRef.current = activeFile;
  filesRef.current = files;
  stdinRef.current = stdin;
  compileModeRef.current = compileMode;
  entryFileRef.current = effectiveEntryFile;
  isRunningRef.current = isRunning;

  const handleSelectFile = useCallback((filename: string) => {
    setActiveFile(filename);
    if (filename.toLowerCase().endsWith(".c")) {
      setLastActiveCFile(filename);
    }
  }, []);

  const handleRun = useCallback(async () => {
    if (isRunningRef.current) return;
    isRunningRef.current = true;
    setIsRunning(true);
    setConsoleTab("output");

    const mode = compileModeRef.current;
    const entry = entryFileRef.current ?? undefined;
    setStatus({
      phase: "compiling",
      message:
        mode === "active" && entry
          ? `Đang chuẩn bị biên dịch ${entry}...`
          : "Đang chuẩn bị biên dịch toàn bộ tệp .c...",
    });

    const snapshotFiles = { ...filesRef.current };
    const snapshotStdin = stdinRef.current;

    const result = await runCProgram(snapshotFiles, snapshotStdin, {
      compileMode: mode,
      entryFile: entry,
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

    const mode = compileModeRef.current;
    const entry = entryFileRef.current ?? undefined;
    setStatus({
      phase: "compiling",
      message: `Đang biên dịch 1 lần (${mode === "active" && entry ? entry : "tất cả .c"}) cho ${activeTestCases.length} test case...`,
    });

    const snapshotFiles = { ...filesRef.current };
    const result = await gradeCProgram(snapshotFiles, activeTestCases, {
      compileMode: mode,
      entryFile: entry,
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
    (rawName: string, initialContent?: string): string | null => {
      const normalized = normalizeVfsPath(rawName);
      if (!normalized) {
        return "Tên tệp không hợp lệ (không dùng ký tự đặc biệt, '..' hoặc 'main.wasm').";
      }
      if (filesRef.current[normalized] !== undefined) {
        return `Tệp "${normalized}" đã tồn tại trong không gian làm việc.`;
      }
      const isNewCFile = normalized.toLowerCase().endsWith(".c");
      const content =
        initialContent !== undefined
          ? initialContent
          : isNewCFile
            ? NEW_C_FILE_SKELETON
            : "";
      setFiles((prev) => ({ ...prev, [normalized]: content }));
      setActiveFile(normalized);
      if (isNewCFile) {
        setLastActiveCFile(normalized);
      }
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
    setLastActiveCFile((prevC) => (prevC === filename ? "main.c" : prevC));
  }, []);

  const handleUploadFiles = useCallback((uploaded: Record<string, string>) => {
    let firstValid: string | null = null;
    let firstCFile: string | null = null;
    setFiles((prev) => {
      const next = { ...prev };
      for (const [rawName, content] of Object.entries(uploaded)) {
        const norm = normalizeVfsPath(rawName);
        if (!norm) continue;
        next[norm] = content;
        if (!firstValid) firstValid = norm;
        if (!firstCFile && norm.toLowerCase().endsWith(".c")) firstCFile = norm;
      }
      return next;
    });
    if (firstValid) {
      setActiveFile(firstValid);
    }
    if (firstCFile) {
      setLastActiveCFile(firstCFile);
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
    setLastActiveCFile("main.c");
    setCompileMode(DEFAULT_COMPILE_MODE);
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
    const nextActive =
      baseline.files["main.c"] !== undefined
        ? "main.c"
        : Object.keys(baseline.files)[0] ?? "main.c";
    setFiles({ ...baseline.files });
    setStdin(baseline.stdin);
    setActiveFile(nextActive);
    setLastActiveCFile(resolveEntryCFile(baseline.files, nextActive) ?? "main.c");
    setCompileMode(DEFAULT_COMPILE_MODE);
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

  const runButtonLabel =
    compileMode === "active"
      ? `Chạy ${effectiveEntryFile ?? "main.c"}`
      : `Chạy tất cả (${cFileCount} .c)`;

  return (
    <div
      data-fullscreen={isFullscreen ? "true" : "false"}
      className={
        isFullscreen
          ? "fixed inset-0 z-50 flex h-dvh w-screen flex-col gap-3 overflow-hidden bg-[var(--bg)] p-4"
          : "flex w-full min-h-[calc(100vh-145px)] flex-col gap-3"
      }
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
        <div className="rounded-[var(--radius-md)] border border-border bg-surface shadow-[var(--shadow-card)]">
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
      <div className="flex flex-wrap items-center justify-between gap-2.5 rounded-[var(--radius-md)] border border-border bg-surface px-3.5 py-2.5 shadow-[var(--shadow-card)]">
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="c-ide-sample-select" className="sr-only">
            Chọn bài mẫu C CT175
          </label>
          <select
            id="c-ide-sample-select"
            value={selectedSampleId}
            onChange={(e) => handleSelectSample(e.target.value)}
            disabled={isRunning}
            className="max-w-[280px] rounded-[var(--radius-sm)] border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-medium text-ink shadow-2xs cursor-pointer"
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

          {/* Compile Mode Segmented Toggle */}
          <div
            role="group"
            aria-label="Chế độ biên dịch tệp C"
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--surface-alt)] p-0.5 text-xs"
          >
            <button
              type="button"
              disabled={isRunning}
              aria-pressed={compileMode === "active"}
              onClick={() => setCompileMode("active")}
              title={`Chỉ biên dịch tệp .c đang mở (${effectiveEntryFile ?? "main.c"}) cùng các tệp .h — tránh lỗi trùng main() / duplicate symbol`}
              className={`rounded-[4px] px-2.5 py-1 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                compileMode === "active"
                  ? "bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                  : "border border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
              }`}
            >
              Chỉ file đang mở
            </button>
            <button
              type="button"
              disabled={isRunning}
              aria-pressed={compileMode === "all"}
              onClick={() => setCompileMode("all")}
              title="Biên dịch và liên kết tất cả tệp .c trong workspace thành 1 chương trình"
              className={`rounded-[4px] px-2.5 py-1 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 ${
                compileMode === "all"
                  ? "bg-[var(--brand)] font-semibold text-[var(--brand-on)] shadow-sm"
                  : "border border-[var(--border-strong)] bg-[var(--surface)] font-medium text-[var(--text)] hover:border-[var(--brand)] hover:bg-[var(--brand-soft)] hover:text-[var(--brand)]"
              }`}
            >
              Gộp tất cả .c
            </button>
          </div>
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
              title={`Biên dịch và chạy ${
                compileMode === "active"
                  ? effectiveEntryFile ?? "main.c"
                  : `toàn bộ ${cFileCount} tệp .c`
              } (Ctrl+Enter)`}
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span style={NO_LIGATURES_STYLE}>{runButtonLabel}</span>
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

          <button
            type="button"
            onClick={() => setIsFullscreen((prev) => !prev)}
            aria-pressed={isFullscreen}
            className="btn btn-sm btn-secondary"
            title={
              isFullscreen
                ? "Thoát chế độ toàn màn hình (Esc)"
                : "Mở rộng C IDE toàn màn hình (Esc để thoát)"
            }
          >
            {isFullscreen ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Thu nhỏ</span>
                <kbd className="hidden text-[0.66rem] sm:inline-block">Esc</kbd>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Toàn màn hình</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Compiler / Execution Status Bar */}
      {status && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col gap-1.5 rounded-[var(--radius-sm)] border-[1.5px] border-brand-border bg-brand-soft px-3 py-2 text-xs text-ink"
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
      <div className="grid min-h-0 flex-1 grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(420px,1fr)]">
        {/* Left: Virtual File Tabs + CodeMirror 6 Editor */}
        <div
          className={`flex flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface shadow-[var(--shadow-card)] ${
            isFullscreen ? "min-h-0 h-full" : "min-h-[620px]"
          }`}
        >
          <VirtualFileTabs
            files={files}
            activeFile={activeFile}
            entryFile={effectiveEntryFile}
            compileMode={compileMode}
            highlightedFiles={highlightedFiles}
            onSelectFile={handleSelectFile}
            onAddFile={handleAddFile}
            onDeleteFile={handleDeleteFile}
            onUploadFiles={handleUploadFiles}
            onDownloadActiveFile={handleDownloadActiveFile}
          />

          <div
            ref={editorHostRef}
            style={NO_LIGATURES_STYLE}
            className={`flex flex-1 flex-col overflow-hidden ${
              isFullscreen
                ? "min-h-0"
                : "min-h-[560px] max-h-[max(560px,calc(100vh-220px))]"
            }`}
            aria-label={`Trình soạn thảo mã nguồn ${activeFile}`}
          />

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-[var(--code-head)] px-3.5 py-1.5 text-xs text-muted">
            <div className="flex items-center gap-2 font-mono" style={NO_LIGATURES_STYLE}>
              <span className="font-semibold text-ink">{activeFile}</span>
              <span>·</span>
              <span>
                Ln {cursorInfo.line}, Col {cursorInfo.col}
              </span>
              <span>·</span>
              <span>{activeFileBytes} B</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span style={NO_LIGATURES_STYLE}>
                {compileMode === "active"
                  ? `Entry: ${effectiveEntryFile ?? "main.c"}`
                  : `Gộp ${cFileCount} tệp .c`}
              </span>
              <span>·</span>
              <span>Clang C17 · WASI VFS · Tự động lưu</span>
            </div>
          </div>
        </div>

        {/* Right: stdin + Output Console / Auto-Grader */}
        <div className="flex min-h-0 flex-col gap-4">
          {/* stdin Pane */}
          <div className="flex shrink-0 flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface shadow-[var(--shadow-card)]">
            <div className="flex items-center justify-between border-b border-border bg-[var(--code-head)] px-3.5 py-2">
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
                  className="inline-flex items-center gap-1 rounded border border-border-strong bg-surface px-2 py-0.5 text-[0.72rem] font-medium text-ink transition-colors hover:border-err hover:bg-err-soft hover:text-err cursor-pointer"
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
              rows={isFullscreen ? 6 : 7}
              spellCheck={false}
              style={NO_LIGATURES_STYLE}
              placeholder={"Nhập dữ liệu cho scanf() tại đây...\nVí dụ:\n4 3\n1 2\n1 3\n2 4"}
              className="min-h-[156px] w-full resize-y border-0 bg-[var(--code-bg)] p-3 font-mono text-[13.5px] leading-relaxed text-ink focus:outline-none"
            />
          </div>

          {/* Output / Grader Tabbed Panel */}
          <div
            className={`flex flex-1 flex-col overflow-hidden rounded-[var(--radius-md)] border border-border bg-surface shadow-[var(--shadow-card)] ${
              isFullscreen ? "min-h-0" : "min-h-[420px]"
            }`}
          >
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
                      ? "border-border-strong border-t-2 border-t-brand bg-surface text-brand -mb-px"
                      : "border-transparent text-ink/75 hover:bg-surface/70 hover:text-ink"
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
                      ? "border-border-strong border-t-2 border-t-brand bg-surface text-brand -mb-px"
                      : "border-transparent text-ink/75 hover:bg-surface/70 hover:text-ink"
                  }`}
                >
                  <FlaskConical className="h-3.5 w-3.5" />
                  <span>Chấm test</span>
                  {activeTestCases.length > 0 && (
                    <span
                      className={`rounded border px-1.5 py-0.25 text-[0.68rem] font-bold ${
                        gradeResult && gradeResult.ok
                          ? gradeResult.passedCount === gradeResult.totalCount
                            ? "border-ok-border bg-ok-soft text-ok"
                            : "border-err-border bg-err-soft text-err"
                          : "border-border-strong bg-surface text-ink"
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
                  className="mb-1 inline-flex items-center gap-1 rounded border border-border-strong bg-surface px-2 py-0.5 text-[0.7rem] font-medium text-ink transition-colors hover:border-brand hover:text-brand cursor-pointer"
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
              <div className="flex flex-1 flex-col gap-3 overflow-auto p-3.5 text-[13px]">
                {!runResult ? (
                  <div className="flex flex-1 flex-col items-center justify-center gap-2.5 py-10 text-center text-muted">
                    <Terminal className="h-8 w-8 opacity-35" />
                    <p className="m-0 text-sm font-medium text-ink">
                      Nhấn <strong style={NO_LIGATURES_STYLE}>{runButtonLabel}</strong> (hoặc{" "}
                      <kbd>Ctrl+Enter</kbd>) để biên dịch &amp; chạy
                    </p>
                    <p className="m-0 max-w-sm text-xs leading-relaxed text-muted">
                      Hỗ trợ đầy đủ <code>scanf</code>/<code>printf</code> và đọc ghi file
                      ảo <code>fopen("dt1.txt", "r")</code>, <code>freopen</code>,{" "}
                      <code>fopen("out.txt", "w")</code>.
                    </p>
                  </div>
                ) : (
                  <>
                    {/* Summary Pill Row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-surface-alt/65 px-3 py-2">
                      <div className="flex flex-wrap items-center gap-2">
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

                        {runResult.compiledFiles && runResult.compiledFiles.length > 0 && (
                          <span
                            className="tag font-mono text-[0.72rem]"
                            style={NO_LIGATURES_STYLE}
                          >
                            {runResult.compiledFiles.join(" + ")}
                          </span>
                        )}

                        {runResult.compileTimeMs > 0 && (
                          <span className="font-mono text-xs text-muted">
                            Biên dịch: {Math.round(runResult.compileTimeMs)} ms
                          </span>
                        )}
                        {runResult.stage === "run" && (
                          <span className="font-mono text-xs text-muted">
                            Chạy: {runResult.durationMs.toFixed(1)} ms
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Runtime Error / Timeout Notice */}
                    {runResult.runtimeError && (
                      <div
                        style={NO_LIGATURES_STYLE}
                        className={`rounded-[var(--radius-sm)] border-[1.5px] p-3 font-mono text-[13px] ${
                          runResult.timedOut
                            ? "border-warn-border bg-warn-soft text-warn"
                            : "border-err-border bg-err-soft text-err"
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
                        className={`overflow-hidden rounded-[var(--radius-sm)] border-[1.5px] ${
                          runResult.stage === "compile" && !runResult.ok
                            ? "border-err-border bg-err-soft"
                            : "border-warn-border bg-warn-soft"
                        }`}
                      >
                        <div
                          className={`border-b px-3 py-1.5 text-xs font-semibold ${
                            runResult.stage === "compile" && !runResult.ok
                              ? "border-err-border text-err"
                              : "border-warn-border text-warn"
                          }`}
                        >
                          {runResult.stage === "compile" && !runResult.ok
                            ? "Thông báo lỗi biên dịch (Clang)"
                            : "Cảnh báo biên dịch (-Wall)"}
                        </div>
                        <pre
                          style={NO_LIGATURES_STYLE}
                          className={`m-0 min-h-[110px] max-h-[340px] overflow-auto whitespace-pre-wrap p-3 font-mono text-[13px] leading-relaxed ${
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
                      <div className="flex flex-wrap items-center gap-1.5 rounded-[var(--radius-sm)] border-[1.5px] border-ok-border bg-ok-soft px-3 py-2">
                        <FileOutput className="h-3.5 w-3.5 shrink-0 text-ok" />
                        <span className="font-semibold text-ok">
                          Tệp vừa tạo / ghi trong Virtual FS:
                        </span>
                        {runResult.changedFiles.map((fname) => (
                          <button
                            key={fname}
                            type="button"
                            onClick={() => handleSelectFile(fname)}
                            style={NO_LIGATURES_STYLE}
                            className="inline-flex items-center gap-1 rounded border-[1.5px] border-ok bg-surface px-2 py-0.5 font-mono text-xs font-bold text-ok hover:bg-ok hover:text-white cursor-pointer"
                          >
                            {fname}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* stdout Box */}
                    {runResult.stage === "run" && (
                      <div className="flex flex-1 flex-col overflow-hidden rounded-[var(--radius-sm)] border border-border bg-[var(--code-bg)]">
                        <div className="flex items-center justify-between border-b border-border bg-[var(--code-head)] px-3 py-1.5 font-mono text-xs font-semibold text-ink">
                          <span>stdout</span>
                          {runResult.truncated && (
                            <span className="text-warn">
                              (Đã cắt bớt vì vượt quá 2 MiB)
                            </span>
                          )}
                        </div>
                        <pre
                          style={NO_LIGATURES_STYLE}
                          className="m-0 min-h-[220px] flex-1 overflow-auto whitespace-pre-wrap p-3.5 font-mono text-[13.5px] leading-relaxed text-ink"
                        >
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
                      <div className="overflow-hidden rounded-[var(--radius-sm)] border-[1.5px] border-err-border bg-err-soft">
                        <div className="border-b border-err-border px-3 py-1.5 font-mono text-xs font-semibold text-err">
                          stderr
                        </div>
                        <pre
                          style={NO_LIGATURES_STYLE}
                          className="m-0 min-h-[84px] max-h-[240px] overflow-auto whitespace-pre-wrap p-3 font-mono text-[13px] leading-relaxed text-err"
                        >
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
