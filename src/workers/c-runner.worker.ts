/// <reference lib="webworker" />

import type { LabTestCase } from "../types/study";
import {
  evaluateTestCaseResult,
  executeWasmWithVfs,
  normalizeVfsPath,
  type TestCaseGradeResult,
} from "../lib/wasiExec";
import {
  DEFAULT_COMPILE_MODE,
  selectCompileInputs,
  type CCompileMode,
  type CGradeResult,
  type CRunResult,
  type CRunnerPhase,
  type WorkerRequestMessage,
  type WorkerResponseMessage,
} from "../lib/cRunner";

const CLANG_CDN_URL =
  "https://cdn.jsdelivr.net/npm/@yowasp/clang@22.0.0-git20695-13/gen/bundle.js";

type YoWaspTree = {
  [name: string]: YoWaspTree | string | Uint8Array;
};

type YoWaspOutputStream = (bytes: Uint8Array | null) => void;

type YoWaspProgressEvent = {
  source: object;
  totalLength: number;
  doneLength: number;
};

type YoWaspRunOptions = {
  stdout?: YoWaspOutputStream | null;
  stderr?: YoWaspOutputStream | null;
  decodeASCII?: boolean;
  fetchProgress?: (event: YoWaspProgressEvent) => void;
};

type YoWaspRunClangFn = (
  args?: string[],
  files?: YoWaspTree,
  options?: YoWaspRunOptions,
) => Promise<YoWaspTree> | YoWaspTree | undefined;

interface YoWaspClangModule {
  runClang: YoWaspRunClangFn;
  Exit?: new (...args: unknown[]) => Error & { code: number; files?: YoWaspTree };
}

let cachedRunClang: YoWaspRunClangFn | null = null;
let cachedExitClass: YoWaspClangModule["Exit"] | null = null;
let compilerResourcesLoaded = false;

const workerScope = self as unknown as DedicatedWorkerGlobalScope;

function post(message: WorkerResponseMessage): void {
  workerScope.postMessage(message);
}

function postStatus(
  requestId: number,
  phase: CRunnerPhase,
  message: string,
  extra?: { progress?: number; currentTest?: number; totalTests?: number },
): void {
  post({
    type: "status",
    requestId,
    phase,
    message,
    ...extra,
  });
}

function decodeChunks(chunks: Uint8Array[]): string {
  if (chunks.length === 0) return "";
  let total = 0;
  for (const c of chunks) total += c.byteLength;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

function insertIntoTree(tree: YoWaspTree, parts: string[], content: string): void {
  if (parts.length === 1) {
    tree[parts[0]] = content;
    return;
  }
  const [head, ...rest] = parts;
  const existing = tree[head];
  let child: YoWaspTree;
  if (existing && typeof existing === "object" && !(existing instanceof Uint8Array)) {
    child = existing;
  } else {
    child = {};
    tree[head] = child;
  }
  insertIntoTree(child, rest, content);
}

async function ensureRunClang(requestId: number): Promise<YoWaspRunClangFn> {
  if (cachedRunClang) {
    return cachedRunClang;
  }
  postStatus(
    requestId,
    "loading-compiler",
    "Đang tải trình biên dịch Clang WASM lần đầu (~23 MB, tự lưu cache trình duyệt)...",
    { progress: 0 },
  );

  const mod = (await import(
    /* @vite-ignore */ CLANG_CDN_URL
  )) as YoWaspClangModule;

  if (typeof mod.runClang !== "function") {
    throw new Error("Gói @yowasp/clang không xuất hàm runClang hợp lệ.");
  }

  cachedRunClang = mod.runClang;
  cachedExitClass = mod.Exit ?? null;
  return cachedRunClang;
}

interface CompileOutcome {
  ok: boolean;
  wasmBytes?: Uint8Array;
  diagnostics: string;
  compileTimeMs: number;
  compileMode: CCompileMode;
  compiledFiles: string[];
}

async function compileWorkspace(
  requestId: number,
  files: Record<string, string>,
  compileMode: CCompileMode = DEFAULT_COMPILE_MODE,
  entryFile?: string,
): Promise<CompileOutcome> {
  const runClang = await ensureRunClang(requestId);

  const selection = selectCompileInputs(files, { compileMode, entryFile });
  const { cSourceFiles, clangFiles } = selection;

  if (cSourceFiles.length === 0) {
    return {
      ok: false,
      diagnostics: "Không tìm thấy tệp mã nguồn .c nào (ví dụ: main.c) để biên dịch.",
      compileTimeMs: 0,
      compileMode: selection.compileMode,
      compiledFiles: [],
    };
  }

  const sourceTree: YoWaspTree = {};
  for (const [normalized, content] of Object.entries(clangFiles)) {
    insertIntoTree(sourceTree, normalized.split("/"), content);
  }

  const compileLabel =
    selection.compileMode === "all" && cSourceFiles.length > 1
      ? `${cSourceFiles.length} tệp .c (${cSourceFiles.join(", ")})`
      : cSourceFiles[0];

  if (compilerResourcesLoaded) {
    postStatus(
      requestId,
      "compiling",
      `Đang biên dịch ${compileLabel} (Clang C17 → WASM)...`,
    );
  } else {
    postStatus(
      requestId,
      "loading-compiler",
      "Đang tải tài nguyên Clang WASM (~23 MB, sẽ được cache cho các lần sau)...",
      { progress: 5 },
    );
  }

  const stderrChunks: Uint8Array[] = [];
  const stdoutChunks: Uint8Array[] = [];
  const progressBySource = new Map<object, { done: number; total: number }>();
  let lastProgressPost = 0;
  let announcedCompiling = compilerResourcesLoaded;

  const stderr = (bytes: Uint8Array | null) => {
    if (bytes && bytes.byteLength > 0) {
      stderrChunks.push(bytes.slice());
    }
  };
  const stdout = (bytes: Uint8Array | null) => {
    if (bytes && bytes.byteLength > 0) {
      stdoutChunks.push(bytes.slice());
    }
  };

  const fetchProgress = (evt: YoWaspProgressEvent) => {
    if (compilerResourcesLoaded) return;
    progressBySource.set(evt.source, {
      done: evt.doneLength,
      total: evt.totalLength,
    });

    let doneSum = 0;
    let totalSum = 0;
    for (const entry of progressBySource.values()) {
      doneSum += entry.done;
      totalSum += entry.total;
    }

    const now = performance.now();
    const pct =
      totalSum > 0 ? Math.min(100, Math.round((doneSum / totalSum) * 100)) : 0;

    if (totalSum > 0 && doneSum >= totalSum) {
      compilerResourcesLoaded = true;
      if (!announcedCompiling) {
        announcedCompiling = true;
        postStatus(
          requestId,
          "compiling",
          `Đang biên dịch ${compileLabel} (Clang C17 → WASM)...`,
        );
      }
      return;
    }

    if (now - lastProgressPost >= 150) {
      lastProgressPost = now;
      const doneMb = (doneSum / (1024 * 1024)).toFixed(1);
      const totalMb = (totalSum / (1024 * 1024)).toFixed(1);
      postStatus(
        requestId,
        "loading-compiler",
        totalSum > 0
          ? `Đang tải trình biên dịch Clang WASM... ${pct}% (${doneMb} / ${totalMb} MB)`
          : "Đang tải trình biên dịch Clang WASM...",
        { progress: pct },
      );
    }
  };

  const argv = [
    "clang",
    "-std=c17",
    "-O1",
    "-Wall",
    ...cSourceFiles,
    "-lm",
    "-o",
    "main.wasm",
  ];

  const compileStartedAt = performance.now();

  try {
    const outFiles = await runClang(argv, sourceTree, {
      stderr,
      stdout,
      decodeASCII: false,
      fetchProgress,
    });
    compilerResourcesLoaded = true;

    const compileTimeMs = Math.max(
      0,
      Math.round((performance.now() - compileStartedAt) * 100) / 100,
    );
    const diagParts = [decodeChunks(stderrChunks), decodeChunks(stdoutChunks)]
      .map((s) => s.trimEnd())
      .filter(Boolean);
    const diagnostics = diagParts.join("\n");

    const rawWasm = outFiles?.["main.wasm"];
    if (!(rawWasm instanceof Uint8Array)) {
      return {
        ok: false,
        diagnostics:
          diagnostics ||
          "Biên dịch thất bại: không tạo được tệp thực thi main.wasm.",
        compileTimeMs,
        compileMode: selection.compileMode,
        compiledFiles: cSourceFiles,
      };
    }

    return {
      ok: true,
      wasmBytes: rawWasm,
      diagnostics,
      compileTimeMs,
      compileMode: selection.compileMode,
      compiledFiles: cSourceFiles,
    };
  } catch (err) {
    const isCompilerExit =
      (cachedExitClass && err instanceof cachedExitClass) ||
      stderrChunks.length > 0 ||
      stdoutChunks.length > 0;
    if (isCompilerExit) {
      compilerResourcesLoaded = true;
    }
    const compileTimeMs = Math.max(
      0,
      Math.round((performance.now() - compileStartedAt) * 100) / 100,
    );
    const diagParts = [decodeChunks(stderrChunks), decodeChunks(stdoutChunks)]
      .map((s) => s.trimEnd())
      .filter(Boolean);
    let diagnostics = diagParts.join("\n");

    if (!diagnostics) {
      const baseMsg =
        err instanceof Error ? err.message : `Lỗi biên dịch: ${String(err)}`;
      diagnostics = isCompilerExit
        ? baseMsg
        : `Không thể tải hoặc khởi chạy trình biên dịch Clang WASM: ${baseMsg}`;
    }

    return {
      ok: false,
      diagnostics,
      compileTimeMs,
      compileMode: selection.compileMode,
      compiledFiles: cSourceFiles,
    };
  }
}

function buildRuntimeVirtualFiles(
  workspaceFiles: Record<string, string>,
): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [rawName, content] of Object.entries(workspaceFiles)) {
    const normalized = normalizeVfsPath(rawName);
    if (!normalized) continue;
    out[normalized] = content;
  }
  return out;
}

function buildTestCaseVirtualFiles(
  workspaceFiles: Record<string, string>,
  testCase: LabTestCase,
): Record<string, string> {
  const out: Record<string, string> = {};
  const expectedNames = new Set(
    Object.keys(testCase.expectedFiles ?? {}).map(
      (name) => normalizeVfsPath(name) ?? name,
    ),
  );

  // Inherit non-source workspace data files except expected output files (preventing stale passes)
  for (const [rawName, content] of Object.entries(workspaceFiles)) {
    const normalized = normalizeVfsPath(rawName);
    if (!normalized) continue;
    const lower = normalized.toLowerCase();
    if (lower.endsWith(".c") || lower.endsWith(".h")) continue;
    if (expectedNames.has(normalized)) continue;
    out[normalized] = content;
  }

  // Test case specific files always override workspace files
  if (testCase.files) {
    for (const [rawName, content] of Object.entries(testCase.files)) {
      const normalized = normalizeVfsPath(rawName);
      if (!normalized) continue;
      out[normalized] = content;
    }
  }

  return out;
}

async function handleRun(
  requestId: number,
  files: Record<string, string>,
  stdin: string,
  compileMode: CCompileMode = DEFAULT_COMPILE_MODE,
  entryFile?: string,
): Promise<void> {
  const compile = await compileWorkspace(requestId, files, compileMode, entryFile);
  if (!compile.ok || !compile.wasmBytes) {
    const result: CRunResult = {
      ok: false,
      stage: "compile",
      diagnostics: compile.diagnostics,
      compileTimeMs: compile.compileTimeMs,
      compileMode: compile.compileMode,
      compiledFiles: compile.compiledFiles,
      exitCode: 1,
      stdout: "",
      stderr: "",
      updatedFiles: {},
      createdFiles: [],
      modifiedFiles: [],
      changedFiles: [],
      durationMs: 0,
    };
    post({ type: "run-result", requestId, result });
    return;
  }

  postStatus(requestId, "running", "Đang thực thi chương trình C (WASI Virtual FS)...");

  const virtualFiles = buildRuntimeVirtualFiles(files);
  const exec = await executeWasmWithVfs(compile.wasmBytes, {
    stdin,
    virtualFiles,
  });

  const result: CRunResult = {
    ok: exec.exitCode === 0 && !exec.runtimeError,
    stage: "run",
    diagnostics: compile.diagnostics,
    compileTimeMs: compile.compileTimeMs,
    compileMode: compile.compileMode,
    compiledFiles: compile.compiledFiles,
    exitCode: exec.exitCode,
    stdout: exec.stdout,
    stderr: exec.stderr,
    updatedFiles: exec.updatedFiles,
    createdFiles: exec.createdFiles,
    modifiedFiles: exec.modifiedFiles,
    changedFiles: exec.changedFiles,
    durationMs: exec.durationMs,
    runtimeError: exec.runtimeError,
    truncated: exec.truncated,
  };

  post({ type: "run-result", requestId, result });
}

async function handleGrade(
  requestId: number,
  files: Record<string, string>,
  testCases: LabTestCase[],
  compileMode: CCompileMode = DEFAULT_COMPILE_MODE,
  entryFile?: string,
): Promise<void> {
  const compile = await compileWorkspace(requestId, files, compileMode, entryFile);
  if (!compile.ok || !compile.wasmBytes) {
    const result: CGradeResult = {
      ok: false,
      stage: "compile",
      diagnostics: compile.diagnostics,
      compileTimeMs: compile.compileTimeMs,
      compileMode: compile.compileMode,
      compiledFiles: compile.compiledFiles,
      results: [],
      passedCount: 0,
      totalCount: testCases.length,
    };
    post({ type: "grade-result", requestId, result });
    return;
  }

  // Compile WASM module ONCE, then execute every test case sequentially
  const compiledModule = await WebAssembly.compile(new Uint8Array(compile.wasmBytes));
  const results: TestCaseGradeResult[] = [];
  let passedCount = 0;

  for (let i = 0; i < testCases.length; i++) {
    const tc = testCases[i];
    postStatus(
      requestId,
      "running",
      `Đang chấm test ${i + 1}/${testCases.length}: ${tc.name}...`,
      { currentTest: i + 1, totalTests: testCases.length },
    );

    const caseFiles = buildTestCaseVirtualFiles(files, tc);
    const exec = await executeWasmWithVfs(compiledModule, {
      stdin: tc.stdin ?? "",
      virtualFiles: caseFiles,
    });

    const graded = evaluateTestCaseResult(tc, exec);
    if (graded.passed) passedCount++;
    results.push(graded);
  }

  const result: CGradeResult = {
    ok: true,
    stage: "grade",
    diagnostics: compile.diagnostics,
    compileTimeMs: compile.compileTimeMs,
    compileMode: compile.compileMode,
    compiledFiles: compile.compiledFiles,
    results,
    passedCount,
    totalCount: testCases.length,
  };

  post({ type: "grade-result", requestId, result });
}

workerScope.onmessage = (event: MessageEvent<WorkerRequestMessage>) => {
  const data = event.data;
  if (!data || typeof data.requestId !== "number") return;

  const task =
    data.type === "run"
      ? handleRun(
          data.requestId,
          data.files,
          data.stdin,
          data.compileMode,
          data.entryFile,
        )
      : data.type === "grade"
        ? handleGrade(
            data.requestId,
            data.files,
            data.testCases,
            data.compileMode,
            data.entryFile,
          )
        : Promise.resolve();

  task.catch((err) => {
    const message =
      err instanceof Error ? err.message : `Lỗi Web Worker: ${String(err)}`;
    post({ type: "error", requestId: data.requestId, message });
  });
};
