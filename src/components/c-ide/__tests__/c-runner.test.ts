import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { wasi } from "@bjorn3/browser_wasi_shim";
import type { LabTestCase } from "@/types/study";
import { ThemeProvider } from "@/store/themeStore";
import {
  compareOutputs,
  evaluateTestCaseResult,
  executeWasmWithVfs,
  normalizeOutput,
  normalizeVfsPath,
} from "@/lib/wasiExec";
import {
  CRunnerClient,
  resolveEntryCFile,
  selectCompileInputs,
  type CGradeRequest,
  type CRunRequest,
  type WorkerRequestMessage,
  type WorkerResponseMessage,
} from "@/lib/cRunner";
import { CPlayground, NEW_C_FILE_SKELETON } from "../CPlayground";
import { C_PLAYGROUND_SAMPLES } from "../samples";

// ============================================================================
// Minimal WebAssembly 1.0 Binary Assembler for Real Offline WASI Unit Tests
// ============================================================================

const I32 = 0x7f;
const I64 = 0x7e;

function uleb128(value: number): number[] {
  const bytes: number[] = [];
  let v = value >>> 0;
  do {
    let b = v & 0x7f;
    v >>>= 7;
    if (v !== 0) b |= 0x80;
    bytes.push(b);
  } while (v !== 0);
  return bytes;
}

function sleb128(value: number): number[] {
  const bytes: number[] = [];
  let v = value | 0;
  let more = true;
  while (more) {
    let b = v & 0x7f;
    v >>= 7;
    if ((v === 0 && (b & 0x40) === 0) || (v === -1 && (b & 0x40) !== 0)) {
      more = false;
    } else {
      b |= 0x80;
    }
    bytes.push(b);
  }
  return bytes;
}

function sleb128BigInt(value: bigint): number[] {
  const bytes: number[] = [];
  let v = value;
  let more = true;
  while (more) {
    let b = Number(v & 0x7fn);
    v >>= 7n;
    if ((v === 0n && (b & 0x40) === 0) || (v === -1n && (b & 0x40) !== 0)) {
      more = false;
    } else {
      b |= 0x80;
    }
    bytes.push(b);
  }
  return bytes;
}

function encStr(text: string): number[] {
  const bytes = Array.from(new TextEncoder().encode(text));
  return [...uleb128(bytes.length), ...bytes];
}

function section(id: number, payload: number[]): number[] {
  return [id, ...uleb128(payload.length), ...payload];
}

function vec(items: number[][]): number[] {
  return [...uleb128(items.length), ...items.flat()];
}

function funcType(params: number[], results: number[]): number[] {
  return [0x60, ...uleb128(params.length), ...params, ...uleb128(results.length), ...results];
}

function i32Const(val: number): number[] {
  return [0x41, ...sleb128(val)];
}

function i64Const(val: bigint): number[] {
  return [0x42, ...sleb128BigInt(val)];
}

function u32LE(val: number): number[] {
  return [val & 0xff, (val >>> 8) & 0xff, (val >>> 16) & 0xff, (val >>> 24) & 0xff];
}

function assembleWasiModule(spec: {
  types: number[][];
  imports: Array<{ module: string; name: string; typeIdx: number }>;
  startTypeIdx: number;
  startLocals?: Array<{ count: number; type: number }>;
  startBody: number[];
  dataSegments?: Array<{ offset: number; bytes: number[] }>;
}): Uint8Array {
  const startFuncIdx = spec.imports.length;
  const locals = spec.startLocals ?? [];
  const localsEncoded = [
    ...uleb128(locals.length),
    ...locals.flatMap((l) => [...uleb128(l.count), l.type]),
  ];
  const body = [...localsEncoded, ...spec.startBody, 0x0b];
  const bodyWithLen = [...uleb128(body.length), ...body];

  const segments = (spec.dataSegments ?? []).map((seg) => [
    0x00, // memory index 0
    ...i32Const(seg.offset),
    0x0b,
    ...uleb128(seg.bytes.length),
    ...seg.bytes,
  ]);

  const bytes: number[] = [
    0x00, 0x61, 0x73, 0x6d, // \0asm
    0x01, 0x00, 0x00, 0x00, // version 1
    ...section(1, vec(spec.types)),
    ...section(
      2,
      vec(
        spec.imports.map((imp) => [
          ...encStr(imp.module),
          ...encStr(imp.name),
          0x00, // func import
          ...uleb128(imp.typeIdx),
        ]),
      ),
    ),
    ...section(3, vec([uleb128(spec.startTypeIdx)])),
    ...section(5, [0x01, 0x00, 0x01]), // 1 memory, min 1 page (64 KiB)
    ...section(
      7,
      vec([
        [...encStr("memory"), 0x02, ...uleb128(0)],
        [...encStr("_start"), 0x00, ...uleb128(startFuncIdx)],
      ]),
    ),
    ...section(10, vec([bodyWithLen])),
    ...(segments.length > 0 ? section(11, vec(segments)) : []),
  ];

  return new Uint8Array(bytes);
}

/**
 * Builds a WASI module that writes `stdoutText` to fd 1 and optional `stderrText` to fd 2,
 * then optionally exits via `proc_exit(exitCode)`.
 */
function buildWriteStreamWasm(
  stdoutText: string,
  stderrText = "",
  exitCode?: number,
): Uint8Array {
  const enc = new TextEncoder();
  const outBytes = Array.from(enc.encode(stdoutText));
  const errBytes = Array.from(enc.encode(stderrText));

  // Memory layout:
  // 0..7   : iovec for stdout (ptr=64, len=outBytes.length)
  // 8..15  : iovec for stderr (ptr=64+outBytes.length, len=errBytes.length)
  // 16..19 : nwritten scratch
  // 64..   : stdout bytes, then stderr bytes
  const outPtr = 64;
  const errPtr = outPtr + outBytes.length;

  const body: number[] = [];
  if (outBytes.length > 0) {
    body.push(
      ...i32Const(1), // fd = stdout
      ...i32Const(0), // iovs ptr
      ...i32Const(1), // iovs len
      ...i32Const(16), // nwritten ptr
      0x10, ...uleb128(0), // call fd_write
      0x1a, // drop errno
    );
  }
  if (errBytes.length > 0) {
    body.push(
      ...i32Const(2), // fd = stderr
      ...i32Const(8), // iovs ptr
      ...i32Const(1), // iovs len
      ...i32Const(16), // nwritten ptr
      0x10, ...uleb128(0), // call fd_write
      0x1a, // drop errno
    );
  }
  if (exitCode !== undefined) {
    body.push(
      ...i32Const(exitCode),
      0x10, ...uleb128(1), // call proc_exit
    );
  }

  return assembleWasiModule({
    types: [
      funcType([I32, I32, I32, I32], [I32]), // 0: fd_write
      funcType([I32], []), // 1: proc_exit
      funcType([], []), // 2: _start
    ],
    imports: [
      { module: "wasi_snapshot_preview1", name: "fd_write", typeIdx: 0 },
      { module: "wasi_snapshot_preview1", name: "proc_exit", typeIdx: 1 },
    ],
    startTypeIdx: 2,
    startBody: body,
    dataSegments: [
      {
        offset: 0,
        bytes: [
          ...u32LE(outPtr),
          ...u32LE(outBytes.length),
          ...u32LE(errPtr),
          ...u32LE(errBytes.length),
        ],
      },
      {
        offset: outPtr,
        bytes: [...outBytes, ...errBytes],
      },
    ],
  });
}

/**
 * Builds a WASI module that reads up to 1024 bytes from fd 0 (stdin)
 * and writes those exact bytes to fd 1 (stdout).
 */
function buildStdinEchoWasm(): Uint8Array {
  // Memory layout:
  // 0..7    : read iovec  (buf=256, len=1024)
  // 8..15   : write iovec (buf=256, len=<filled from nread>)
  // 16..19  : nread
  // 20..23  : nwritten
  // 256..   : buffer
  const body: number[] = [
    // fd_read(0, 0, 1, 16)
    ...i32Const(0),
    ...i32Const(0),
    ...i32Const(1),
    ...i32Const(16),
    0x10, ...uleb128(0), // call fd_read
    0x1a, // drop

    // mem[12] (write iovec len) = mem[16] (nread)
    ...i32Const(12),
    ...i32Const(16),
    0x28, 0x02, 0x00, // i32.load align=2 offset=0
    0x36, 0x02, 0x00, // i32.store align=2 offset=0

    // fd_write(1, 8, 1, 20)
    ...i32Const(1),
    ...i32Const(8),
    ...i32Const(1),
    ...i32Const(20),
    0x10, ...uleb128(1), // call fd_write
    0x1a, // drop
  ];

  return assembleWasiModule({
    types: [
      funcType([I32, I32, I32, I32], [I32]), // 0: fd_read / fd_write
      funcType([], []), // 1: _start
    ],
    imports: [
      { module: "wasi_snapshot_preview1", name: "fd_read", typeIdx: 0 },
      { module: "wasi_snapshot_preview1", name: "fd_write", typeIdx: 0 },
    ],
    startTypeIdx: 1,
    startBody: body,
    dataSegments: [
      {
        offset: 0,
        bytes: [
          ...u32LE(256), ...u32LE(1024), // read iovec
          ...u32LE(256), ...u32LE(0), // write iovec
        ],
      },
    ],
  });
}

/**
 * Builds a WASI module that:
 * 1. Opens `inFile` (e.g. "dt1.txt") via `path_open` on preopen fd 3 (".").
 * 2. Reads its content into memory via `fd_read`.
 * 3. Closes `inFile` via `fd_close`.
 * 4. Creates/truncates `outFile` (e.g. "out.txt") via `path_open` with OFLAGS_CREAT | OFLAGS_TRUNC.
 * 5. Writes `prefix` + read content into `outFile` via `fd_write`, and also echoes the read content to stdout (fd 1).
 * 6. Closes `outFile` and exits cleanly via `proc_exit(0)`.
 */
function buildVfsCopyAndEchoWasm(
  inFile: string,
  outFile: string,
  prefix = "OK:",
): Uint8Array {
  const enc = new TextEncoder();
  const inNameBytes = Array.from(enc.encode(inFile));
  const outNameBytes = Array.from(enc.encode(outFile));
  const prefixBytes = Array.from(enc.encode(prefix));

  // Memory layout:
  // 0..7    : read iovec  (buf=512 + prefixBytes.length, len=1024)
  // 8..15   : file write iovec (buf=512, len=prefixBytes.length + nread)
  // 16..23  : stdout write iovec (buf=512 + prefixBytes.length, len=nread)
  // 32..35  : inFd
  // 36..39  : outFd
  // 40..43  : nread
  // 44..47  : nwritten
  // 128..   : inNameBytes
  // 256..   : outNameBytes
  // 512..   : prefixBytes followed by file content buffer
  const inNamePtr = 128;
  const outNamePtr = 256;
  const outBufPtr = 512;
  const readBufPtr = outBufPtr + prefixBytes.length;

  const openWriteFlags = wasi.OFLAGS_CREAT | wasi.OFLAGS_TRUNC;
  const fullRights = 0xffffffffn;

  const body: number[] = [
    // 1. path_open(3, 0, inNamePtr, inNameLen, 0, fullRights, fullRights, 0, 32)
    ...i32Const(3),
    ...i32Const(0),
    ...i32Const(inNamePtr),
    ...i32Const(inNameBytes.length),
    ...i32Const(0),
    ...i64Const(fullRights),
    ...i64Const(fullRights),
    ...i32Const(0),
    ...i32Const(32),
    0x10, ...uleb128(0), // call path_open
    0x1a, // drop

    // 2. fd_read(mem[32], 0, 1, 40)
    ...i32Const(32),
    0x28, 0x02, 0x00,
    ...i32Const(0),
    ...i32Const(1),
    ...i32Const(40),
    0x10, ...uleb128(1), // call fd_read
    0x1a, // drop

    // 3. fd_close(mem[32])
    ...i32Const(32),
    0x28, 0x02, 0x00,
    0x10, ...uleb128(3), // call fd_close
    0x1a, // drop

    // 4. path_open(3, 0, outNamePtr, outNameLen, CREAT|TRUNC, fullRights, fullRights, 0, 36)
    ...i32Const(3),
    ...i32Const(0),
    ...i32Const(outNamePtr),
    ...i32Const(outNameBytes.length),
    ...i32Const(openWriteFlags),
    ...i64Const(fullRights),
    ...i64Const(fullRights),
    ...i32Const(0),
    ...i32Const(36),
    0x10, ...uleb128(0), // call path_open
    0x1a, // drop

    // Set file write iovec len at mem[12] = prefixBytes.length + mem[40]
    ...i32Const(12),
    ...i32Const(40),
    0x28, 0x02, 0x00,
    ...i32Const(prefixBytes.length),
    0x6a, // i32.add
    0x36, 0x02, 0x00,

    // Set stdout write iovec len at mem[20] = mem[40]
    ...i32Const(20),
    ...i32Const(40),
    0x28, 0x02, 0x00,
    0x36, 0x02, 0x00,

    // 5a. fd_write(mem[36], 8, 1, 44) -> writes prefix + dt1 content to out.txt
    ...i32Const(36),
    0x28, 0x02, 0x00,
    ...i32Const(8),
    ...i32Const(1),
    ...i32Const(44),
    0x10, ...uleb128(2), // call fd_write
    0x1a, // drop

    // 5b. fd_write(1, 16, 1, 44) -> echoes dt1 content to stdout
    ...i32Const(1),
    ...i32Const(16),
    ...i32Const(1),
    ...i32Const(44),
    0x10, ...uleb128(2), // call fd_write
    0x1a, // drop

    // 6. fd_close(mem[36])
    ...i32Const(36),
    0x28, 0x02, 0x00,
    0x10, ...uleb128(3), // call fd_close
    0x1a, // drop

    // 7. proc_exit(0)
    ...i32Const(0),
    0x10, ...uleb128(4), // call proc_exit
  ];

  return assembleWasiModule({
    types: [
      funcType([I32, I32, I32, I32, I32, I64, I64, I32, I32], [I32]), // 0: path_open
      funcType([I32, I32, I32, I32], [I32]), // 1: fd_read / fd_write
      funcType([I32], [I32]), // 2: fd_close
      funcType([I32], []), // 3: proc_exit
      funcType([], []), // 4: _start
    ],
    imports: [
      { module: "wasi_snapshot_preview1", name: "path_open", typeIdx: 0 }, // 0
      { module: "wasi_snapshot_preview1", name: "fd_read", typeIdx: 1 }, // 1
      { module: "wasi_snapshot_preview1", name: "fd_write", typeIdx: 1 }, // 2
      { module: "wasi_snapshot_preview1", name: "fd_close", typeIdx: 2 }, // 3
      { module: "wasi_snapshot_preview1", name: "proc_exit", typeIdx: 3 }, // 4
    ],
    startTypeIdx: 4,
    startBody: body,
    dataSegments: [
      {
        offset: 0,
        bytes: [
          ...u32LE(readBufPtr), ...u32LE(1024), // read iovec
          ...u32LE(outBufPtr), ...u32LE(0), // file write iovec
          ...u32LE(readBufPtr), ...u32LE(0), // stdout iovec
        ],
      },
      { offset: inNamePtr, bytes: inNameBytes },
      { offset: outNamePtr, bytes: outNameBytes },
      { offset: outBufPtr, bytes: prefixBytes },
    ],
  });
}

// ============================================================================
// Test Suites
// ============================================================================

describe("normalizeOutput & compareOutputs", () => {
  it("normalizes CRLF/CR line endings and trims trailing spaces per line", () => {
    const actual = "1 2 0   \r\n2 0 1\t \r\n0 1 0 \r\n\r\n";
    const expected = "1 2 0\n2 0 1\n0 1 0";
    expect(normalizeOutput(actual)).toBe(expected);
    expect(compareOutputs(actual, expected)).toBe(true);
  });

  it("handles missing trailing newline identically to trailing newline", () => {
    expect(compareOutputs("deg(1) = 4", "deg(1) = 4\n")).toBe(true);
    expect(compareOutputs("YES\n", "YES")).toBe(true);
  });

  it("preserves leading indentation while trimming trailing spaces", () => {
    expect(normalizeOutput("  1 -> 3   \n  3 -> 6\t")).toBe("  1 -> 3\n  3 -> 6");
    expect(compareOutputs("  1 -> 3", "1 -> 3")).toBe(false);
  });

  it("supports strict whitespace mode when normalizeWhitespace is false", () => {
    expect(compareOutputs("1 2 \r\n", "1 2\n", false)).toBe(false);
    expect(compareOutputs("1 2\r\n", "1 2\n", false)).toBe(true);
  });
});

describe("normalizeVfsPath", () => {
  it("cleans leading ./ and slashes and rejects unsafe paths or main.wasm", () => {
    expect(normalizeVfsPath("./dt1.txt")).toBe("dt1.txt");
    expect(normalizeVfsPath("/data/in.txt")).toBe("data/in.txt");
    expect(normalizeVfsPath("sub\\file.txt")).toBe("sub/file.txt");
    expect(normalizeVfsPath("main.wasm")).toBeNull();
    expect(normalizeVfsPath("../secret.txt")).toBeNull();
    expect(normalizeVfsPath("")).toBeNull();
  });
});

describe("executeWasmWithVfs (Real WASI execution)", () => {
  it("captures stdout without losing the final line when trailing newline is omitted", async () => {
    const wasm = buildWriteStreamWasm("deg(1) = 4", "warning: test");
    const res = await executeWasmWithVfs(wasm);

    expect(res.exitCode).toBe(0);
    expect(res.runtimeError).toBeUndefined();
    expect(res.stdout).toBe("deg(1) = 4");
    expect(res.stderr).toBe("warning: test");
    expect(res.durationMs).toBeGreaterThanOrEqual(0);
  });

  it("decodes UTF-8 Vietnamese stdout accurately", async () => {
    const wasm = buildWriteStreamWasm("Đồ thị liên thông: ĐẠT 100%");
    const res = await executeWasmWithVfs(wasm);

    expect(res.exitCode).toBe(0);
    expect(res.stdout).toBe("Đồ thị liên thông: ĐẠT 100%");
  });

  it("pipes stdin (fd 0) to stdout (fd 1) accurately", async () => {
    const wasm = buildStdinEchoWasm();
    const input = "4 3\n1 2\n1 3\n2 4";
    const res = await executeWasmWithVfs(wasm, { stdin: input });

    expect(res.exitCode).toBe(0);
    expect(res.stdout).toBe(input);
  });

  it("catches WASIProcExit non-zero exit codes cleanly without throwing", async () => {
    const wasm = buildWriteStreamWasm("before exit", "", 42);
    const res = await executeWasmWithVfs(wasm);

    expect(res.exitCode).toBe(42);
    expect(res.stdout).toBe("before exit");
    expect(res.runtimeError).toBeUndefined();
  });

  it("reads dt1.txt and writes new out.txt through PreopenDirectory Virtual FS", async () => {
    const wasm = buildVfsCopyAndEchoWasm("dt1.txt", "out.txt", "KQ:\n");
    const dt1Content = "4 4\n1 2\n1 3\n2 3\n1 1\n";

    const res = await executeWasmWithVfs(wasm, {
      virtualFiles: {
        "dt1.txt": dt1Content,
        "main.wasm": "should-be-ignored",
      },
    });

    expect(res.exitCode).toBe(0);
    expect(res.stdout).toBe(dt1Content);
    expect(res.updatedFiles["dt1.txt"]).toBe(dt1Content);
    expect(res.updatedFiles["out.txt"]).toBe(`KQ:\n${dt1Content}`);
    expect(res.updatedFiles["main.wasm"]).toBeUndefined();
    expect(res.createdFiles).toEqual(["out.txt"]);
    expect(res.modifiedFiles).toEqual([]);
    expect(res.changedFiles).toEqual(["out.txt"]);
  });

  it("detects modified files when overwriting an existing file in Virtual FS", async () => {
    const wasm = buildVfsCopyAndEchoWasm("dt1.txt", "out.txt", "NEW:");
    const res = await executeWasmWithVfs(wasm, {
      virtualFiles: {
        "dt1.txt": "3 2\n1 2\n2 3",
        "out.txt": "OLD DATA",
      },
    });

    expect(res.exitCode).toBe(0);
    expect(res.updatedFiles["out.txt"]).toBe("NEW:3 2\n1 2\n2 3");
    expect(res.createdFiles).toEqual([]);
    expect(res.modifiedFiles).toEqual(["out.txt"]);
    expect(res.changedFiles).toEqual(["out.txt"]);
  });

  it("supports nested directory paths in PreopenDirectory Virtual FS", async () => {
    const wasm = buildVfsCopyAndEchoWasm("sub/dt1.txt", "sub/out.txt", "SUB:");
    const res = await executeWasmWithVfs(wasm, {
      virtualFiles: {
        "sub/dt1.txt": "hello nested",
      },
    });

    expect(res.exitCode).toBe(0);
    expect(res.updatedFiles["sub/out.txt"]).toBe("SUB:hello nested");
    expect(res.createdFiles).toEqual(["sub/out.txt"]);
  });

  it("caps output safely when stdout exceeds maxOutputBytes", async () => {
    const wasm = buildWriteStreamWasm("ABCDEFGHIJ");
    const res = await executeWasmWithVfs(wasm, { maxOutputBytes: 5 });

    expect(res.exitCode).toBe(0);
    expect(res.stdout).toBe("ABCDE");
    expect(res.truncated).toBe(true);
  });

  it("reuses one compiled WebAssembly.Module across multiple isolated test cases", async () => {
    const wasmBytes = buildVfsCopyAndEchoWasm("dt1.txt", "out.txt", "RES:");
    const compiledModule = await WebAssembly.compile(new Uint8Array(wasmBytes));

    const testCases: LabTestCase[] = [
      {
        id: "t1",
        name: "Test 1 — Pass both stdout and out.txt",
        files: { "dt1.txt": "1 2   \r\n" },
        expectedStdout: "1 2",
        expectedFiles: { "out.txt": "RES:1 2" },
      },
      {
        id: "t2",
        name: "Test 2 — Isolated VFS with different dt1.txt",
        files: { "dt1.txt": "9 8" },
        expectedStdout: "9 8",
        expectedFiles: { "out.txt": "RES:9 8" },
      },
      {
        id: "t3",
        name: "Test 3 — Fail expected out.txt mismatch",
        files: { "dt1.txt": "5 5" },
        expectedStdout: "5 5",
        expectedFiles: { "out.txt": "WRONG" },
      },
    ];

    const results = [];
    for (const tc of testCases) {
      const exec = await executeWasmWithVfs(compiledModule, {
        stdin: tc.stdin ?? "",
        virtualFiles: tc.files ?? {},
      });
      results.push(evaluateTestCaseResult(tc, exec));
    }

    expect(results[0].passed).toBe(true);
    expect(results[0].stdoutMatched).toBe(true);
    expect(results[0].fileChecks).toHaveLength(1);
    expect(results[0].fileChecks[0].passed).toBe(true);

    expect(results[1].passed).toBe(true);
    expect(results[1].actualStdout).toBe("9 8");
    expect(results[1].fileChecks[0].actual).toBe("RES:9 8");

    expect(results[2].passed).toBe(false);
    expect(results[2].stdoutMatched).toBe(true);
    expect(results[2].fileChecks[0].passed).toBe(false);
    expect(results[2].fileChecks[0].actual).toBe("RES:5 5");
  });

  it("marks test case as FAIL when program returns non-zero exit code", async () => {
    const wasm = buildWriteStreamWasm("expected output", "", 1);
    const exec = await executeWasmWithVfs(wasm);
    const graded = evaluateTestCaseResult(
      {
        id: "nonzero",
        name: "Non-zero exit",
        expectedStdout: "expected output",
      },
      exec,
    );

    expect(graded.stdoutMatched).toBe(true);
    expect(graded.exitCode).toBe(1);
    expect(graded.passed).toBe(false);
  });
});

describe("C_PLAYGROUND_SAMPLES", () => {
  it("provides all 4 CT175 starter samples with main.c and test cases", () => {
    expect(C_PLAYGROUND_SAMPLES).toHaveLength(4);
    for (const sample of C_PLAYGROUND_SAMPLES) {
      expect(sample.files["main.c"]).toContain("int main");
      expect(sample.testCases.length).toBeGreaterThanOrEqual(2);
    }
    expect(C_PLAYGROUND_SAMPLES[1].files["dt1.txt"]).toBeDefined();
    expect(C_PLAYGROUND_SAMPLES[2].files["main.c"]).toContain('freopen("dt1.txt"');
    expect(C_PLAYGROUND_SAMPLES[3].files["main.c"]).toContain("dijkstra");
  });
});

describe("CRunnerClient timeout & worker reset", () => {
  const originalWorker = globalThis.Worker;

  afterEach(() => {
    globalThis.Worker = originalWorker;
    vi.useRealTimers();
  });

  it("terminates a hanging worker on Time Limit Exceeded and recreates a fresh worker", async () => {
    vi.useFakeTimers();

    const createdWorkers: Array<{
      terminated: boolean;
      onmessage: ((e: MessageEvent<WorkerResponseMessage>) => void) | null;
      onerror: ((e: ErrorEvent) => void) | null;
      onmessageerror: (() => void) | null;
      postMessage: (msg: { requestId: number }) => void;
      terminate: () => void;
    }> = [];

    class FakeWorker {
      terminated = false;
      onmessage: ((e: MessageEvent<WorkerResponseMessage>) => void) | null = null;
      onerror: ((e: ErrorEvent) => void) | null = null;
      onmessageerror: (() => void) | null = null;

      constructor() {
        createdWorkers.push(this);
      }

      postMessage(msg: { requestId: number }) {
        // Simulate compiler ready and entering infinite while(1) execution
        this.onmessage?.({
          data: {
            type: "status",
            requestId: msg.requestId,
            phase: "running",
            message: "Đang thực thi...",
          },
        } as MessageEvent<WorkerResponseMessage>);
      }

      terminate() {
        this.terminated = true;
      }
    }

    globalThis.Worker = FakeWorker as unknown as typeof Worker;

    const client = new CRunnerClient();
    const statuses: string[] = [];
    const runPromise = client.run(
      { "main.c": "int main(void){ while(1){} }" },
      "",
      {
        timeoutMs: 5000,
        onStatus: (evt) => statuses.push(evt.phase),
      },
    );

    expect(statuses).toContain("running");
    expect(createdWorkers).toHaveLength(1);
    expect(createdWorkers[0].terminated).toBe(false);

    await vi.advanceTimersByTimeAsync(5000);
    const result = await runPromise;

    expect(result.ok).toBe(false);
    expect(result.timedOut).toBe(true);
    expect(result.runtimeError).toContain("Time Limit Exceeded (5s)");
    expect(createdWorkers[0].terminated).toBe(true);
    // Fresh worker was immediately recreated after termination
    expect(createdWorkers).toHaveLength(2);
    expect(createdWorkers[1].terminated).toBe(false);

    client.dispose();
  });
});

describe("CPlayground prompt banner sync", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("updates prompt banner to active sample when switched and restores lab prompt on Reset", () => {
    render(
      createElement(
        ThemeProvider,
        null,
        createElement(CPlayground, {
          initialCode: "#include <stdio.h>\nint main(void){ return 0; }\n",
          initialFiles: { "dt1.txt": "3 2\n1 2\n2 3\n" },
          exerciseTitle: "Bài lab b1-5: Đọc dt1.txt",
          exerciseSpec: "Mô tả riêng của bài thực hành b1-5.",
          testCases: [
            { id: "lab-t1", name: "Lab test 1", expectedStdout: "ok" },
            { id: "lab-t2", name: "Lab test 2", expectedStdout: "ok" },
            { id: "lab-t3", name: "Lab test 3", expectedStdout: "ok" },
          ],
          storageId: "test-lab-b1-5",
        }),
      ),
    );

    // Initially shows the lab exercise banner and 3 lab tests
    expect(screen.getByText("Bài lab b1-5: Đọc dt1.txt")).toBeTruthy();
    expect(screen.getByText("Mô tả riêng của bài thực hành b1-5.")).toBeTruthy();
    expect(screen.getByText("3 test tự chấm")).toBeTruthy();

    // Switch to built-in sample #2 (fopen dt1.txt -> out.txt)
    const sampleSelect = screen.getByLabelText("Chọn bài mẫu C CT175") as HTMLSelectElement;
    fireEvent.change(sampleSelect, { target: { value: "fopen-dt1-out" } });

    const sample2 = C_PLAYGROUND_SAMPLES[1];
    expect(screen.queryByText("Bài lab b1-5: Đọc dt1.txt")).toBeNull();
    expect(screen.queryByText("Mô tả riêng của bài thực hành b1-5.")).toBeNull();
    expect(screen.getByText(sample2.description)).toBeTruthy();
    expect(screen.getByText("2 test tự chấm")).toBeTruthy();

    // Click Reset ("Khôi phục") -> restores the lab prompt & 3 lab tests
    fireEvent.click(screen.getByRole("button", { name: /Khôi phục/i }));
    expect(screen.getByText("Bài lab b1-5: Đọc dt1.txt")).toBeTruthy();
    expect(screen.getByText("Mô tả riêng của bài thực hành b1-5.")).toBeTruthy();
    expect(screen.getByText("3 test tự chấm")).toBeTruthy();
  });
});

describe("selectCompileInputs & resolveEntryCFile (compileMode active vs all)", () => {
  const multiFileWorkspace: Record<string, string> = {
    "main.c": "int main(void) { return 0; }\n",
    "main2.c": '#include "graph.h"\nint main(void) { return MAX_N; }\n',
    "graph.h": "#define MAX_N 100\n",
    "utils/helper.h": "static inline int add1(int x) { return x + 1; }\n",
    "dt1.txt": "4 3\n1 2\n2 3\n3 4\n",
  };

  it('defaults to compileMode "active" and compiles ONLY main2.c + .h headers (ignoring main.c)', () => {
    const selection = selectCompileInputs(multiFileWorkspace, {
      entryFile: "main2.c",
    });

    expect(selection.compileMode).toBe("active");
    expect(selection.entryFile).toBe("main2.c");
    expect(selection.cSourceFiles).toEqual(["main2.c"]);
    expect(selection.headerFiles).toEqual(["graph.h", "utils/helper.h"]);
    expect(Object.keys(selection.clangFiles).sort()).toEqual([
      "graph.h",
      "main2.c",
      "utils/helper.h",
    ]);
    expect(selection.clangFiles["main.c"]).toBeUndefined();
    expect(selection.clangFiles["dt1.txt"]).toBeUndefined();
  });

  it('links ALL .c files plus .h headers when compileMode is "all"', () => {
    const selection = selectCompileInputs(multiFileWorkspace, {
      compileMode: "all",
      entryFile: "main2.c",
    });

    expect(selection.compileMode).toBe("all");
    expect(selection.entryFile).toBe("main2.c");
    expect(selection.cSourceFiles).toEqual(["main.c", "main2.c"]);
    expect(selection.headerFiles).toEqual(["graph.h", "utils/helper.h"]);
    expect(Object.keys(selection.clangFiles).sort()).toEqual([
      "graph.h",
      "main.c",
      "main2.c",
      "utils/helper.h",
    ]);
    expect(selection.clangFiles["dt1.txt"]).toBeUndefined();
  });

  it("falls back to last active .c file or main.c when viewing .txt/.h files", () => {
    expect(resolveEntryCFile(multiFileWorkspace, "dt1.txt", "main2.c")).toBe("main2.c");
    expect(resolveEntryCFile(multiFileWorkspace, "graph.h", null)).toBe("main.c");

    const fromDataFile = selectCompileInputs(multiFileWorkspace, {
      compileMode: "active",
      entryFile: "dt1.txt",
    });
    expect(fromDataFile.entryFile).toBe("main.c");
    expect(fromDataFile.cSourceFiles).toEqual(["main.c"]);
    expect(fromDataFile.clangFiles["main2.c"]).toBeUndefined();

    const noMainWorkspace = {
      "bai2.c": "int main(void) { return 0; }\n",
      "dt1.txt": "1 0\n",
    };
    const fallbackSel = selectCompileInputs(noMainWorkspace, {
      compileMode: "active",
      entryFile: "dt1.txt",
    });
    expect(fallbackSel.entryFile).toBe("bai2.c");
    expect(fallbackSel.cSourceFiles).toEqual(["bai2.c"]);

    const noCWorkspace = { "dt1.txt": "1 0\n", "graph.h": "#define X 1\n" };
    const emptySel = selectCompileInputs(noCWorkspace, { compileMode: "active" });
    expect(emptySel.entryFile).toBeNull();
    expect(emptySel.cSourceFiles).toEqual([]);
  });
});

describe("CRunnerClient compileMode & entryFile payloads", () => {
  const originalWorker = globalThis.Worker;

  afterEach(() => {
    globalThis.Worker = originalWorker;
  });

  it("sends compileMode and entryFile in CRunRequest and CGradeRequest", async () => {
    const sentMessages: WorkerRequestMessage[] = [];

    class CapturingWorker {
      onmessage: ((e: MessageEvent<WorkerResponseMessage>) => void) | null = null;
      onerror: ((e: ErrorEvent) => void) | null = null;
      onmessageerror: (() => void) | null = null;

      postMessage(msg: WorkerRequestMessage) {
        sentMessages.push(msg);
        if (msg.type === "run") {
          const response: WorkerResponseMessage = {
            type: "run-result",
            requestId: msg.requestId,
            result: {
              ok: true,
              stage: "run",
              diagnostics: "",
              compileTimeMs: 10,
              compileMode: msg.compileMode,
              compiledFiles: msg.entryFile ? [msg.entryFile] : [],
              exitCode: 0,
              stdout: "ok",
              stderr: "",
              updatedFiles: {},
              createdFiles: [],
              modifiedFiles: [],
              changedFiles: [],
              durationMs: 1,
            },
          };
          this.onmessage?.({
            data: response,
          } as MessageEvent<WorkerResponseMessage>);
        } else if (msg.type === "grade") {
          const response: WorkerResponseMessage = {
            type: "grade-result",
            requestId: msg.requestId,
            result: {
              ok: true,
              stage: "grade",
              diagnostics: "",
              compileTimeMs: 10,
              compileMode: msg.compileMode,
              compiledFiles: ["main.c", "main2.c"],
              results: [],
              passedCount: 0,
              totalCount: 0,
            },
          };
          this.onmessage?.({
            data: response,
          } as MessageEvent<WorkerResponseMessage>);
        }
      }

      terminate() {
        // noop
      }
    }

    globalThis.Worker = CapturingWorker as unknown as typeof Worker;

    const client = new CRunnerClient();
    const files = {
      "main.c": "int main(void) { return 0; }\n",
      "main2.c": "int main(void) { return 0; }\n",
      "graph.h": "#define N 10\n",
    };

    // 1. Default run -> compileMode: "active", entryFile: "main.c"
    await client.run(files, "");
    const firstReq = sentMessages[0] as CRunRequest;
    expect(firstReq.compileMode).toBe("active");
    expect(firstReq.entryFile).toBe("main.c");

    // 2. Explicit active run on main2.c
    await client.run(files, "", { compileMode: "active", entryFile: "main2.c" });
    const secondReq = sentMessages[1] as CRunRequest;
    expect(secondReq.compileMode).toBe("active");
    expect(secondReq.entryFile).toBe("main2.c");

    // 3. Explicit all-files grade request
    await client.grade(files, [], { compileMode: "all", entryFile: "main2.c" });
    const thirdReq = sentMessages[2] as CGradeRequest;
    expect(thirdReq.compileMode).toBe("all");
    expect(thirdReq.entryFile).toBe("main2.c");

    client.dispose();
  });
});

describe("CPlayground multi-file UX, C skeleton & fullscreen toggle", () => {
  afterEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it("prefills runnable C skeleton for new .c files, tracks last active .c entry, toggles compileMode, and supports fullscreen with Esc exit", () => {
    const { container } = render(
      createElement(
        ThemeProvider,
        null,
        createElement(CPlayground, {
          storageId: "test-multi-c-ux",
        }),
      ),
    );

    // Default compileMode is "active" ("Chỉ file đang mở") and Run button shows main.c
    const activeModeBtn = screen.getByRole("button", { name: "Chỉ file đang mở" });
    const allModeBtn = screen.getByRole("button", { name: "Gộp tất cả .c" });
    expect(activeModeBtn.getAttribute("aria-pressed")).toBe("true");
    expect(allModeBtn.getAttribute("aria-pressed")).toBe("false");
    expect(screen.getByRole("button", { name: /Chạy main\.c/i })).toBeTruthy();

    // Create a new C file "main2.c" via "+ File"
    fireEvent.click(screen.getByRole("button", { name: /^File$/i }));
    const fileInput = screen.getByLabelText("Tên tệp mới:") as HTMLInputElement;
    fireEvent.change(fileInput, { target: { value: "main2.c" } });
    fireEvent.click(screen.getByRole("button", { name: "Tạo tệp" }));

    // Run button now reflects main2.c and CodeMirror editor contains the runnable C skeleton
    expect(screen.getByRole("button", { name: /Chạy main2\.c/i })).toBeTruthy();
    const editorHost = screen.getByLabelText("Trình soạn thảo mã nguồn main2.c");
    expect(editorHost.textContent).toContain("#include <stdio.h>");
    expect(editorHost.textContent).toContain("int main(void)");
    expect(NEW_C_FILE_SKELETON).toContain("return 0;");

    // Switching to dt1.txt keeps main2.c as the entry file on the Run button
    fireEvent.click(screen.getByRole("tab", { name: /dt1\.txt/i }));
    expect(screen.getByRole("button", { name: /Chạy main2\.c/i })).toBeTruthy();

    // Switching to "Gộp tất cả .c" updates Run button to reflect both .c files
    fireEvent.click(allModeBtn);
    expect(allModeBtn.getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: /Chạy tất cả \(2 \.c\)/i })).toBeTruthy();

    // Fullscreen toggle activates overlay and Esc exits back to normal mode
    const rootWrapper = container.querySelector("[data-fullscreen]") as HTMLElement;
    expect(rootWrapper.dataset.fullscreen).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: /Toàn màn hình/i }));
    expect(rootWrapper.dataset.fullscreen).toBe("true");
    expect(rootWrapper.className).toContain("fixed inset-0 z-50");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(rootWrapper.dataset.fullscreen).toBe("false");
  });
});
