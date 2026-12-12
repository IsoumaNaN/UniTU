import {
  ConsoleStdout,
  Directory,
  File,
  OpenFile,
  PreopenDirectory,
  WASI,
  WASIProcExit,
  type Fd,
  type Inode,
} from "@bjorn3/browser_wasi_shim";
import type { LabTestCase } from "../types/study";

const MAX_STREAM_BYTES = 2 * 1024 * 1024; // 2 MiB cap per output stream

export interface WasiExecOptions {
  stdin?: string;
  virtualFiles?: Record<string, string>;
  args?: string[];
  env?: string[];
  maxOutputBytes?: number;
}

export interface WasiExecResult {
  exitCode: number;
  stdout: string;
  stderr: string;
  updatedFiles: Record<string, string>;
  createdFiles: string[];
  modifiedFiles: string[];
  changedFiles: string[];
  durationMs: number;
  runtimeError?: string;
  truncated?: boolean;
}

export interface FileGradeCheck {
  filename: string;
  passed: boolean;
  expected: string;
  actual: string | null;
}

export interface TestCaseGradeResult {
  testId: string;
  name: string;
  description?: string;
  passed: boolean;
  exitCode: number;
  durationMs: number;
  stdin: string;
  inputFiles?: Record<string, string>;
  actualStdout: string;
  expectedStdout?: string;
  stdoutMatched: boolean;
  stderr: string;
  fileChecks: FileGradeCheck[];
  runtimeError?: string;
  timedOut?: boolean;
}

/**
 * Normalize program output for deterministic comparison across platforms.
 * - Always normalizes CRLF / CR line endings to LF (`\n`).
 * - When `normalizeWhitespace` is true (default), trims trailing spaces/tabs
 *   on each line and strips trailing blank newlines at EOF so typical C
 *   outputs like `printf("%d ", x); printf("\n");` match clean expected text.
 */
export function normalizeOutput(text: string, normalizeWhitespace = true): string {
  const unix = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!normalizeWhitespace) {
    return unix;
  }
  return unix
    .split("\n")
    .map((line) => line.replace(/[ \t]+$/g, ""))
    .join("\n")
    .replace(/\n+$/g, "");
}

/**
 * Compare actual and expected outputs using normalized line/whitespace rules.
 */
export function compareOutputs(
  actual: string,
  expected: string,
  normalizeWhitespace = true,
): boolean {
  return (
    normalizeOutput(actual, normalizeWhitespace) ===
    normalizeOutput(expected, normalizeWhitespace)
  );
}

/**
 * Normalize a relative virtual filesystem path (strips leading `./` or `/`).
 * Returns null if the path is empty, invalid, escapes root (`..`), or is `main.wasm`.
 */
export function normalizeVfsPath(rawPath: string): string | null {
  const cleaned = rawPath.replace(/\\/g, "/").replace(/^\.\/+/, "").replace(/^\/+/, "");
  if (!cleaned) return null;
  const parts = cleaned.split("/").filter((part) => part.length > 0 && part !== ".");
  if (parts.length === 0 || parts.some((part) => part === ".." || part.includes("\0"))) {
    return null;
  }
  const normalized = parts.join("/");
  if (normalized === "main.wasm") return null;
  return normalized;
}

function insertIntoDirMap(
  rootMap: Map<string, Inode>,
  pathParts: string[],
  data: Uint8Array,
): void {
  if (pathParts.length === 1) {
    rootMap.set(pathParts[0], new File(data));
    return;
  }
  const [dirName, ...rest] = pathParts;
  const existing = rootMap.get(dirName);
  let dir: Directory;
  if (existing instanceof Directory) {
    dir = existing;
  } else {
    dir = new Directory(new Map<string, Inode>());
    rootMap.set(dirName, dir);
  }
  insertIntoDirMap(dir.contents, rest, data);
}

function collectDirFiles(
  dir: Directory,
  prefix: string,
  out: Record<string, string>,
  dec: TextDecoder,
): void {
  for (const [name, entry] of dir.contents.entries()) {
    const fullPath = prefix ? `${prefix}/${name}` : name;
    if (entry instanceof File) {
      if (fullPath === "main.wasm") continue;
      out[fullPath] = dec.decode(entry.data);
    } else if (entry instanceof Directory) {
      collectDirFiles(entry, fullPath, out, dec);
    }
  }
}

function createByteCollector(maxBytes: number): {
  fd: ConsoleStdout;
  read: () => { text: string; truncated: boolean };
} {
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  let truncated = false;

  const fd = new ConsoleStdout((chunk: Uint8Array) => {
    if (chunk.byteLength === 0) return;
    if (totalBytes >= maxBytes) {
      truncated = true;
      return;
    }
    const remaining = maxBytes - totalBytes;
    if (chunk.byteLength > remaining) {
      chunks.push(chunk.slice(0, remaining));
      totalBytes += remaining;
      truncated = true;
    } else {
      chunks.push(chunk.slice());
      totalBytes += chunk.byteLength;
    }
  });

  const read = (): { text: string; truncated: boolean } => {
    const merged = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    const dec = new TextDecoder("utf-8", { fatal: false });
    return { text: dec.decode(merged), truncated };
  };

  return { fd, read };
}

/**
 * Execute a compiled `wasm32-wasi` binary or pre-compiled `WebAssembly.Module`
 * with isolated stdin, byte-accurate stdout/stderr capture, and an in-memory
 * `PreopenDirectory(".")` supporting real C `fopen`/`freopen`/`fprintf`.
 */
export async function executeWasmWithVfs(
  wasm: Uint8Array | WebAssembly.Module,
  options: WasiExecOptions = {},
): Promise<WasiExecResult> {
  const {
    stdin = "",
    virtualFiles = {},
    args = ["main.wasm"],
    env = [],
    maxOutputBytes = MAX_STREAM_BYTES,
  } = options;

  const enc = new TextEncoder();
  const dec = new TextDecoder("utf-8", { fatal: false });

  const dirMap = new Map<string, Inode>();
  const initialFiles = new Map<string, string>();

  for (const [rawName, content] of Object.entries(virtualFiles)) {
    const normalized = normalizeVfsPath(rawName);
    if (!normalized) continue;
    initialFiles.set(normalized, content);
    insertIntoDirMap(dirMap, normalized.split("/"), enc.encode(content));
  }

  const workDir = new PreopenDirectory(".", dirMap);
  const stdinFd = new OpenFile(new File(enc.encode(stdin)));
  const stdoutCollector = createByteCollector(maxOutputBytes);
  const stderrCollector = createByteCollector(maxOutputBytes);

  const fds: Fd[] = [stdinFd, stdoutCollector.fd, stderrCollector.fd, workDir];
  const wasi = new WASI(args, env, fds, { debug: false });

  const compiledModule =
    wasm instanceof WebAssembly.Module
      ? wasm
      : await WebAssembly.compile(new Uint8Array(wasm));

  const instance = await WebAssembly.instantiate(compiledModule, {
    wasi_snapshot_preview1: wasi.wasiImport,
  });

  const exportsObj = instance.exports as {
    memory?: unknown;
    _start?: unknown;
  };

  if (typeof exportsObj._start !== "function") {
    throw new Error("Compiled WASM module does not export WASI entry point `_start`.");
  }
  if (!(exportsObj.memory instanceof WebAssembly.Memory)) {
    throw new Error("Compiled WASM module does not export linear `memory`.");
  }

  let exitCode = 0;
  let runtimeError: string | undefined;
  const startedAt = performance.now();

  try {
    exitCode = wasi.start(
      instance as unknown as {
        exports: { memory: WebAssembly.Memory; _start: () => unknown };
      },
    );
  } catch (err) {
    if (err instanceof WASIProcExit) {
      exitCode = err.code;
    } else if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      typeof (err as { code: unknown }).code === "number" &&
      err instanceof Error &&
      err.name === "WASIProcExit"
    ) {
      exitCode = (err as { code: number }).code;
    } else {
      exitCode = -1;
      runtimeError =
        err instanceof Error
          ? `${err.name}: ${err.message}`
          : String(err);
    }
  }

  const durationMs = Math.max(0, Math.round((performance.now() - startedAt) * 100) / 100);
  const stdoutRead = stdoutCollector.read();
  const stderrRead = stderrCollector.read();

  const updatedFiles: Record<string, string> = {};
  collectDirFiles(workDir.dir, "", updatedFiles, dec);

  const createdFiles: string[] = [];
  const modifiedFiles: string[] = [];

  for (const [name, content] of Object.entries(updatedFiles)) {
    if (!initialFiles.has(name)) {
      createdFiles.push(name);
    } else if (initialFiles.get(name) !== content) {
      modifiedFiles.push(name);
    }
  }

  return {
    exitCode,
    stdout: stdoutRead.text,
    stderr: stderrRead.text,
    updatedFiles,
    createdFiles,
    modifiedFiles,
    changedFiles: [...createdFiles, ...modifiedFiles],
    durationMs,
    runtimeError,
    truncated: stdoutRead.truncated || stderrRead.truncated || undefined,
  };
}

/**
 * Evaluate a single `LabTestCase` against a `WasiExecResult`, checking exit code,
 * optional `expectedStdout`, and optional `expectedFiles`.
 */
export function evaluateTestCaseResult(
  testCase: LabTestCase,
  execResult: WasiExecResult,
): TestCaseGradeResult {
  const normWs = testCase.normalizeWhitespace !== false;

  const stdoutMatched =
    testCase.expectedStdout === undefined
      ? true
      : compareOutputs(execResult.stdout, testCase.expectedStdout, normWs);

  const fileChecks: FileGradeCheck[] = [];
  if (testCase.expectedFiles) {
    for (const [rawFilename, expectedContent] of Object.entries(testCase.expectedFiles)) {
      const filename = normalizeVfsPath(rawFilename) ?? rawFilename;
      const actualContent =
        Object.prototype.hasOwnProperty.call(execResult.updatedFiles, filename)
          ? execResult.updatedFiles[filename]
          : null;
      const matched =
        actualContent !== null && compareOutputs(actualContent, expectedContent, normWs);
      fileChecks.push({
        filename,
        passed: matched,
        expected: expectedContent,
        actual: actualContent,
      });
    }
  }

  const allFilesMatched = fileChecks.every((fc) => fc.passed);
  const passed =
    execResult.exitCode === 0 &&
    !execResult.runtimeError &&
    stdoutMatched &&
    allFilesMatched;

  return {
    testId: testCase.id,
    name: testCase.name,
    description: testCase.description,
    passed,
    exitCode: execResult.exitCode,
    durationMs: execResult.durationMs,
    stdin: testCase.stdin ?? "",
    inputFiles: testCase.files,
    actualStdout: execResult.stdout,
    expectedStdout: testCase.expectedStdout,
    stdoutMatched,
    stderr: execResult.stderr,
    fileChecks,
    runtimeError: execResult.runtimeError,
  };
}
