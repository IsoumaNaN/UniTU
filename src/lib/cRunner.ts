import type { LabTestCase } from "../types/study";
import { normalizeVfsPath, type TestCaseGradeResult } from "./wasiExec";

export type CRunnerPhase = "loading-compiler" | "compiling" | "running";

export type CCompileMode = "active" | "all";

export const DEFAULT_COMPILE_MODE: CCompileMode = "active";

export interface CompileSelection {
  compileMode: CCompileMode;
  entryFile: string | null;
  /** `.c` source files passed on the Clang command line. */
  cSourceFiles: string[];
  /** `.h` header files available to Clang `#include`. */
  headerFiles: string[];
  /** Exact normalized file map mounted into Clang's source tree (selected `.c` + all `.h`). */
  clangFiles: Record<string, string>;
}

function sortCSourceNames(names: string[]): string[] {
  return [...names].sort((a, b) => {
    if (a === "main.c") return -1;
    if (b === "main.c") return 1;
    return a.localeCompare(b);
  });
}

/**
 * Resolve the active `.c` entry file from a workspace file map.
 * Priority:
 * 1. `preferredEntry` if it normalizes to an existing `.c` file in `files`.
 * 2. `fallbackEntry` (e.g. last active `.c` file) if it normalizes to an existing `.c` file.
 * 3. `"main.c"` if present.
 * 4. First `.c` file in sorted order, or `null` if no `.c` file exists.
 */
export function resolveEntryCFile(
  files: Record<string, string>,
  preferredEntry?: string | null,
  fallbackEntry?: string | null,
): string | null {
  const cFiles: string[] = [];
  const cSet = new Set<string>();

  for (const rawName of Object.keys(files)) {
    const normalized = normalizeVfsPath(rawName);
    if (!normalized) continue;
    if (normalized.toLowerCase().endsWith(".c") && !cSet.has(normalized)) {
      cSet.add(normalized);
      cFiles.push(normalized);
    }
  }

  if (cFiles.length === 0) return null;

  for (const candidate of [preferredEntry, fallbackEntry]) {
    if (!candidate) continue;
    const norm = normalizeVfsPath(candidate);
    if (norm && norm.toLowerCase().endsWith(".c") && cSet.has(norm)) {
      return norm;
    }
  }

  if (cSet.has("main.c")) {
    return "main.c";
  }

  return sortCSourceNames(cFiles)[0] ?? null;
}

/**
 * Select which `.c` source files and `.h` header files are sent to Clang.
 * - `"active"` (default): compiles ONLY the resolved active `.c` entry file plus all `.h` headers,
 *   ignoring sibling `.c` files so multiple standalone programs (`main.c`, `main2.c`, ...) never
 *   collide on duplicate symbols.
 * - `"all"`: compiles and links all `.c` files in the workspace together alongside all `.h` headers.
 */
export function selectCompileInputs(
  files: Record<string, string>,
  options: { compileMode?: CCompileMode; entryFile?: string | null } = {},
): CompileSelection {
  const compileMode: CCompileMode = options.compileMode ?? DEFAULT_COMPILE_MODE;
  const normalizedFiles: Record<string, string> = {};
  const allCFiles: string[] = [];
  const headerFiles: string[] = [];

  for (const [rawName, content] of Object.entries(files)) {
    const normalized = normalizeVfsPath(rawName);
    if (!normalized) continue;
    normalizedFiles[normalized] = content;
  }

  for (const name of Object.keys(normalizedFiles)) {
    const lower = name.toLowerCase();
    if (lower.endsWith(".c")) {
      allCFiles.push(name);
    } else if (lower.endsWith(".h")) {
      headerFiles.push(name);
    }
  }

  const sortedCFiles = sortCSourceNames(allCFiles);
  headerFiles.sort((a, b) => a.localeCompare(b));

  const resolvedEntry = resolveEntryCFile(normalizedFiles, options.entryFile);
  const cSourceFiles =
    compileMode === "all"
      ? sortedCFiles
      : resolvedEntry
        ? [resolvedEntry]
        : [];

  const clangFiles: Record<string, string> = {};
  for (const cFile of cSourceFiles) {
    clangFiles[cFile] = normalizedFiles[cFile];
  }
  for (const hFile of headerFiles) {
    clangFiles[hFile] = normalizedFiles[hFile];
  }

  return {
    compileMode,
    entryFile: resolvedEntry,
    cSourceFiles,
    headerFiles,
    clangFiles,
  };
}

export interface CRunnerStatusEvent {
  phase: CRunnerPhase;
  message: string;
  progress?: number;
  currentTest?: number;
  totalTests?: number;
}

export interface CRunResult {
  ok: boolean;
  stage: "compile" | "run";
  diagnostics: string;
  compileTimeMs: number;
  exitCode: number;
  stdout: string;
  stderr: string;
  updatedFiles: Record<string, string>;
  createdFiles: string[];
  modifiedFiles: string[];
  changedFiles: string[];
  durationMs: number;
  compileMode?: CCompileMode;
  compiledFiles?: string[];
  runtimeError?: string;
  timedOut?: boolean;
  cancelled?: boolean;
  truncated?: boolean;
}

export interface CGradeResult {
  ok: boolean;
  stage: "compile" | "grade";
  diagnostics: string;
  compileTimeMs: number;
  compileMode?: CCompileMode;
  compiledFiles?: string[];
  results: TestCaseGradeResult[];
  passedCount: number;
  totalCount: number;
  timedOut?: boolean;
  cancelled?: boolean;
  error?: string;
}

export interface CRunRequest {
  type: "run";
  requestId: number;
  files: Record<string, string>;
  stdin: string;
  compileMode?: CCompileMode;
  entryFile?: string;
}

export interface CGradeRequest {
  type: "grade";
  requestId: number;
  files: Record<string, string>;
  testCases: LabTestCase[];
  compileMode?: CCompileMode;
  entryFile?: string;
}

export type WorkerRunRequest = CRunRequest;
export type WorkerGradeRequest = CGradeRequest;

export type WorkerRequestMessage = CRunRequest | CGradeRequest;

export interface WorkerStatusMessage {
  type: "status";
  requestId: number;
  phase: CRunnerPhase;
  message: string;
  progress?: number;
  currentTest?: number;
  totalTests?: number;
}

export interface WorkerRunResultMessage {
  type: "run-result";
  requestId: number;
  result: CRunResult;
}

export interface WorkerGradeResultMessage {
  type: "grade-result";
  requestId: number;
  result: CGradeResult;
}

export interface WorkerErrorMessage {
  type: "error";
  requestId: number;
  message: string;
}

export type WorkerResponseMessage =
  | WorkerStatusMessage
  | WorkerRunResultMessage
  | WorkerGradeResultMessage
  | WorkerErrorMessage;

export interface CRunnerOptions {
  /** Execution timeout in milliseconds (default: 5000ms). */
  timeoutMs?: number;
  /** Initial CDN compiler load timeout in milliseconds (default: 90000ms). */
  compilerLoadTimeoutMs?: number;
  /** Compilation timeout in milliseconds (default: 30000ms). */
  compileTimeoutMs?: number;
  /** Compilation mode: `"active"` (default, single active `.c` + `.h`) or `"all"` (link all `.c` + `.h`). */
  compileMode?: CCompileMode;
  /** Preferred entry `.c` file when `compileMode` is `"active"`. */
  entryFile?: string;
  onStatus?: (event: CRunnerStatusEvent) => void;
}

export const DEFAULT_EXEC_TIMEOUT_MS = 5000;
export const DEFAULT_COMPILER_LOAD_TIMEOUT_MS = 90_000;
export const DEFAULT_COMPILE_TIMEOUT_MS = 30_000;

interface PendingJob {
  requestId: number;
  kind: "run" | "grade";
  phase: CRunnerPhase;
  timer: ReturnType<typeof setTimeout> | null;
  timeoutMs: number;
  compilerLoadTimeoutMs: number;
  compileTimeoutMs: number;
  onStatus?: (event: CRunnerStatusEvent) => void;
  totalTests?: number;
  resolveRun?: (result: CRunResult) => void;
  resolveGrade?: (result: CGradeResult) => void;
}

function formatTimeoutSec(ms: number): string {
  const sec = ms / 1000;
  return Number.isInteger(sec) ? `${sec}s` : `${sec.toFixed(1)}s`;
}

/**
 * Manages the Clang + WASI Web Worker lifecycle with hard execution timeout
 * protection (5s default for execution, 90s for initial compiler CDN load).
 * Terminates and recreates a clean worker immediately on TLE or cancellation.
 */
export class CRunnerClient {
  private worker: Worker | null = null;
  private compilerLoaded = false;
  private nextRequestId = 1;
  private activeJob: PendingJob | null = null;

  public get isCompilerLoaded(): boolean {
    return this.compilerLoaded;
  }

  private createWorkerInstance(): Worker {
    const worker = new Worker(
      new URL("../workers/c-runner.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (event: MessageEvent<WorkerResponseMessage>) => {
      this.handleWorkerMessage(event.data);
    };
    worker.onerror = (event: ErrorEvent) => {
      const msg = event.message || "Lỗi không xác định trong Web Worker biên dịch C.";
      this.failActiveJobWithWorkerReset(msg);
    };
    worker.onmessageerror = () => {
      this.failActiveJobWithWorkerReset("Không thể giải mã dữ liệu trả về từ Web Worker.");
    };
    return worker;
  }

  private ensureWorker(): Worker {
    if (!this.worker) {
      this.worker = this.createWorkerInstance();
    }
    return this.worker;
  }

  /**
   * Terminate the current worker immediately and spin up a fresh replacement
   * so subsequent runs stay responsive with zero leaked state.
   */
  private terminateAndRecreateWorker(): void {
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // ignore termination errors
      }
      this.worker = null;
    }
    this.compilerLoaded = false;
    if (typeof Worker !== "undefined") {
      try {
        this.worker = this.createWorkerInstance();
      } catch {
        this.worker = null;
      }
    }
  }

  private clearJobTimer(job: PendingJob): void {
    if (job.timer !== null) {
      clearTimeout(job.timer);
      job.timer = null;
    }
  }

  private armTimer(job: PendingJob, durationMs: number): void {
    this.clearJobTimer(job);
    job.timer = setTimeout(() => {
      if (this.activeJob?.requestId !== job.requestId) return;
      this.handleJobTimeout(job);
    }, durationMs);
  }

  private handleJobTimeout(job: PendingJob): void {
    this.clearJobTimer(job);
    this.activeJob = null;
    this.terminateAndRecreateWorker();

    let message: string;
    if (job.phase === "loading-compiler") {
      message = `Hết thời gian tải trình biên dịch Clang WASM (${formatTimeoutSec(
        job.compilerLoadTimeoutMs,
      )}). Vui lòng kiểm tra kết nối mạng và thử lại.`;
    } else if (job.phase === "compiling") {
      message = `Hết thời gian biên dịch (${formatTimeoutSec(job.compileTimeoutMs)}).`;
    } else {
      message = `Time Limit Exceeded (${formatTimeoutSec(
        job.timeoutMs,
      )}) — Chương trình vượt quá giới hạn thời gian chạy (kiểm tra vòng lặp vô hạn hoặc đệ quy vô tận).`;
    }

    if (job.kind === "run" && job.resolveRun) {
      job.resolveRun({
        ok: false,
        stage: job.phase === "running" ? "run" : "compile",
        diagnostics: job.phase === "running" ? "" : message,
        compileTimeMs: 0,
        exitCode: -1,
        stdout: "",
        stderr: "",
        updatedFiles: {},
        createdFiles: [],
        modifiedFiles: [],
        changedFiles: [],
        durationMs: job.phase === "running" ? job.timeoutMs : 0,
        runtimeError: message,
        timedOut: true,
      });
    } else if (job.kind === "grade" && job.resolveGrade) {
      job.resolveGrade({
        ok: false,
        stage: job.phase === "running" ? "grade" : "compile",
        diagnostics: job.phase === "running" ? "" : message,
        compileTimeMs: 0,
        results: [],
        passedCount: 0,
        totalCount: job.totalTests ?? 0,
        timedOut: true,
        error: message,
      });
    }
  }

  private failActiveJobWithWorkerReset(errorMessage: string): void {
    const job = this.activeJob;
    if (!job) {
      this.terminateAndRecreateWorker();
      return;
    }
    this.clearJobTimer(job);
    this.activeJob = null;
    this.terminateAndRecreateWorker();

    if (job.kind === "run" && job.resolveRun) {
      job.resolveRun({
        ok: false,
        stage: job.phase === "running" ? "run" : "compile",
        diagnostics: errorMessage,
        compileTimeMs: 0,
        exitCode: -1,
        stdout: "",
        stderr: "",
        updatedFiles: {},
        createdFiles: [],
        modifiedFiles: [],
        changedFiles: [],
        durationMs: 0,
        runtimeError: errorMessage,
      });
    } else if (job.kind === "grade" && job.resolveGrade) {
      job.resolveGrade({
        ok: false,
        stage: job.phase === "running" ? "grade" : "compile",
        diagnostics: errorMessage,
        compileTimeMs: 0,
        results: [],
        passedCount: 0,
        totalCount: job.totalTests ?? 0,
        error: errorMessage,
      });
    }
  }

  private handleWorkerMessage(msg: WorkerResponseMessage): void {
    const job = this.activeJob;
    if (!job || msg.requestId !== job.requestId) {
      return;
    }

    if (msg.type === "status") {
      job.phase = msg.phase;
      if (msg.phase === "loading-compiler") {
        // Keep the generous initial CDN download timeout while compiler loads
        this.armTimer(job, job.compilerLoadTimeoutMs);
      } else if (msg.phase === "compiling") {
        this.compilerLoaded = true;
        this.armTimer(job, job.compileTimeoutMs);
      } else if (msg.phase === "running") {
        this.compilerLoaded = true;
        // Strict per-run / per-test execution timeout (5s default)
        this.armTimer(job, job.timeoutMs);
      }

      job.onStatus?.({
        phase: msg.phase,
        message: msg.message,
        progress: msg.progress,
        currentTest: msg.currentTest,
        totalTests: msg.totalTests,
      });
      return;
    }

    this.clearJobTimer(job);
    this.activeJob = null;

    if (msg.type === "run-result" && job.resolveRun) {
      if (msg.result.ok || msg.result.stage === "run") {
        this.compilerLoaded = true;
      }
      job.resolveRun(msg.result);
      return;
    }

    if (msg.type === "grade-result" && job.resolveGrade) {
      if (msg.result.ok || msg.result.stage === "grade") {
        this.compilerLoaded = true;
      }
      job.resolveGrade(msg.result);
      return;
    }

    if (msg.type === "error") {
      if (job.kind === "run" && job.resolveRun) {
        job.resolveRun({
          ok: false,
          stage: "compile",
          diagnostics: msg.message,
          compileTimeMs: 0,
          exitCode: -1,
          stdout: "",
          stderr: "",
          updatedFiles: {},
          createdFiles: [],
          modifiedFiles: [],
          changedFiles: [],
          durationMs: 0,
          runtimeError: msg.message,
        });
      } else if (job.kind === "grade" && job.resolveGrade) {
        job.resolveGrade({
          ok: false,
          stage: "compile",
          diagnostics: msg.message,
          compileTimeMs: 0,
          results: [],
          passedCount: 0,
          totalCount: job.totalTests ?? 0,
          error: msg.message,
        });
      }
    }
  }

  /**
   * Cancel any in-flight compile/execution immediately and recreate a clean worker.
   */
  public cancel(): void {
    const job = this.activeJob;
    if (!job) return;
    this.clearJobTimer(job);
    this.activeJob = null;
    this.terminateAndRecreateWorker();

    if (job.kind === "run" && job.resolveRun) {
      job.resolveRun({
        ok: false,
        stage: job.phase === "running" ? "run" : "compile",
        diagnostics: "",
        compileTimeMs: 0,
        exitCode: -1,
        stdout: "",
        stderr: "",
        updatedFiles: {},
        createdFiles: [],
        modifiedFiles: [],
        changedFiles: [],
        durationMs: 0,
        runtimeError: "Đã dừng thực thi theo yêu cầu người dùng.",
        cancelled: true,
      });
    } else if (job.kind === "grade" && job.resolveGrade) {
      job.resolveGrade({
        ok: false,
        stage: job.phase === "running" ? "grade" : "compile",
        diagnostics: "",
        compileTimeMs: 0,
        results: [],
        passedCount: 0,
        totalCount: job.totalTests ?? 0,
        cancelled: true,
        error: "Đã dừng chấm test theo yêu cầu người dùng.",
      });
    }
  }

  /**
   * Compile and run a C workspace once with given stdin and virtual files.
   */
  public run(
    files: Record<string, string>,
    stdin = "",
    options: CRunnerOptions = {},
  ): Promise<CRunResult> {
    if (this.activeJob) {
      this.cancel();
    }

    const requestId = this.nextRequestId++;
    const timeoutMs = options.timeoutMs ?? DEFAULT_EXEC_TIMEOUT_MS;
    const compilerLoadTimeoutMs =
      options.compilerLoadTimeoutMs ?? DEFAULT_COMPILER_LOAD_TIMEOUT_MS;
    const compileTimeoutMs = options.compileTimeoutMs ?? DEFAULT_COMPILE_TIMEOUT_MS;

    return new Promise<CRunResult>((resolve) => {
      const initialPhase: CRunnerPhase = this.compilerLoaded
        ? "compiling"
        : "loading-compiler";
      const job: PendingJob = {
        requestId,
        kind: "run",
        phase: initialPhase,
        timer: null,
        timeoutMs,
        compilerLoadTimeoutMs,
        compileTimeoutMs,
        onStatus: options.onStatus,
        resolveRun: resolve,
      };
      this.activeJob = job;
      this.armTimer(
        job,
        this.compilerLoaded ? compileTimeoutMs : compilerLoadTimeoutMs,
      );

      try {
        const worker = this.ensureWorker();
        const compileMode: CCompileMode = options.compileMode ?? DEFAULT_COMPILE_MODE;
        const entryFile = resolveEntryCFile(files, options.entryFile) ?? options.entryFile;
        const payload: CRunRequest = {
          type: "run",
          requestId,
          files,
          stdin,
          compileMode,
          entryFile,
        };
        worker.postMessage(payload);
      } catch (err) {
        const msg =
          err instanceof Error
            ? `Không thể khởi chạy Web Worker: ${err.message}`
            : "Không thể khởi chạy Web Worker.";
        this.failActiveJobWithWorkerReset(msg);
      }
    });
  }

  /**
   * Compile the C workspace ONCE and grade it sequentially against all test cases.
   */
  public grade(
    files: Record<string, string>,
    testCases: LabTestCase[],
    options: CRunnerOptions = {},
  ): Promise<CGradeResult> {
    if (this.activeJob) {
      this.cancel();
    }

    const requestId = this.nextRequestId++;
    const timeoutMs = options.timeoutMs ?? DEFAULT_EXEC_TIMEOUT_MS;
    const compilerLoadTimeoutMs =
      options.compilerLoadTimeoutMs ?? DEFAULT_COMPILER_LOAD_TIMEOUT_MS;
    const compileTimeoutMs = options.compileTimeoutMs ?? DEFAULT_COMPILE_TIMEOUT_MS;

    return new Promise<CGradeResult>((resolve) => {
      const initialPhase: CRunnerPhase = this.compilerLoaded
        ? "compiling"
        : "loading-compiler";
      const job: PendingJob = {
        requestId,
        kind: "grade",
        phase: initialPhase,
        timer: null,
        timeoutMs,
        compilerLoadTimeoutMs,
        compileTimeoutMs,
        onStatus: options.onStatus,
        totalTests: testCases.length,
        resolveGrade: resolve,
      };
      this.activeJob = job;
      this.armTimer(
        job,
        this.compilerLoaded ? compileTimeoutMs : compilerLoadTimeoutMs,
      );

      try {
        const worker = this.ensureWorker();
        const compileMode: CCompileMode = options.compileMode ?? DEFAULT_COMPILE_MODE;
        const entryFile = resolveEntryCFile(files, options.entryFile) ?? options.entryFile;
        const payload: CGradeRequest = {
          type: "grade",
          requestId,
          files,
          testCases,
          compileMode,
          entryFile,
        };
        worker.postMessage(payload);
      } catch (err) {
        const msg =
          err instanceof Error
            ? `Không thể khởi chạy Web Worker: ${err.message}`
            : "Không thể khởi chạy Web Worker.";
        this.failActiveJobWithWorkerReset(msg);
      }
    });
  }

  /**
   * Dispose the underlying worker completely (without recreating).
   */
  public dispose(): void {
    if (this.activeJob) {
      this.clearJobTimer(this.activeJob);
      this.activeJob = null;
    }
    if (this.worker) {
      try {
        this.worker.terminate();
      } catch {
        // ignore
      }
      this.worker = null;
    }
    this.compilerLoaded = false;
  }
}

let sharedClient: CRunnerClient | null = null;

export function getCRunnerClient(): CRunnerClient {
  if (!sharedClient) {
    sharedClient = new CRunnerClient();
  }
  return sharedClient;
}

export function runCProgram(
  files: Record<string, string>,
  stdin = "",
  options?: CRunnerOptions,
): Promise<CRunResult> {
  return getCRunnerClient().run(files, stdin, options);
}

export function gradeCProgram(
  files: Record<string, string>,
  testCases: LabTestCase[],
  options?: CRunnerOptions,
): Promise<CGradeResult> {
  return getCRunnerClient().grade(files, testCases, options);
}

export function cancelCRun(): void {
  sharedClient?.cancel();
}

export function disposeCRunner(): void {
  sharedClient?.dispose();
  sharedClient = null;
}
