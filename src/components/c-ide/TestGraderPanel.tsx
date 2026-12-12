import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileCheck2,
  Play,
  XCircle,
} from "lucide-react";
import type { LabTestCase } from "@/types/study";
import type { CGradeResult } from "@/lib/cRunner";
import { normalizeOutput, type TestCaseGradeResult } from "@/lib/wasiExec";

export interface TestGraderPanelProps {
  testCases: LabTestCase[];
  gradeResult: CGradeResult | null;
  isRunning: boolean;
  currentTestIndex?: number;
  onRunGrade: () => void;
  onLoadTestToSandbox?: (testCase: LabTestCase) => void;
}

interface DiffLineRow {
  lineNo: number;
  expected: string | null;
  actual: string | null;
  same: boolean;
}

const NO_LIGATURES_STYLE = {
  fontVariantLigatures: "none",
  fontFeatureSettings: '"liga" 0, "calt" 0',
} as const;

function buildLineDiff(
  expectedRaw: string,
  actualRaw: string,
  normalizeWhitespace: boolean,
): DiffLineRow[] {
  const expNorm = normalizeOutput(expectedRaw, normalizeWhitespace);
  const actNorm = normalizeOutput(actualRaw, normalizeWhitespace);
  const expLines = expNorm === "" ? [] : expNorm.split("\n");
  const actLines = actNorm === "" ? [] : actNorm.split("\n");
  const maxLen = Math.max(expLines.length, actLines.length);

  const rows: DiffLineRow[] = [];
  for (let i = 0; i < maxLen; i++) {
    const expected = i < expLines.length ? expLines[i] : null;
    const actual = i < actLines.length ? actLines[i] : null;
    rows.push({
      lineNo: i + 1,
      expected,
      actual,
      same: expected === actual,
    });
  }
  return rows;
}

function OutputDiffView({
  expected,
  actual,
  normalizeWhitespace,
}: {
  expected: string;
  actual: string;
  normalizeWhitespace: boolean;
}) {
  const rows = buildLineDiff(expected, actual, normalizeWhitespace);

  if (rows.length === 0) {
    return (
      <div className="rounded border border-border bg-[var(--code-bg)] px-2.5 py-2 font-mono text-xs text-muted">
        (Cả đầu ra mong đợi và thực tế đều trống)
      </div>
    );
  }

  return (
    <div className="grid gap-2.5 sm:grid-cols-2">
      <div className="overflow-hidden rounded border border-border bg-[var(--code-bg)]">
        <div className="border-b border-border bg-[var(--code-head)] px-3 py-1.5 text-xs font-semibold text-muted">
          Mong đợi (Expected)
        </div>
        <div
          style={NO_LIGATURES_STYLE}
          className="max-h-72 overflow-auto font-mono text-[13px] leading-relaxed"
        >
          {rows.map((row) => (
            <div
              key={`exp-${row.lineNo}`}
              className={`flex gap-2 px-2.5 py-0.5 whitespace-pre ${
                row.same
                  ? ""
                  : row.expected !== null
                    ? "bg-ok-soft text-ok"
                    : "bg-surface-alt/60 text-muted"
              }`}
            >
              <span className="w-5 shrink-0 select-none text-right text-[0.72rem] opacity-55">
                {row.lineNo}
              </span>
              <span className="min-w-0 flex-1 break-all">
                {row.expected === null ? "∅ (thiếu dòng)" : row.expected || " "}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded border border-border bg-[var(--code-bg)]">
        <div className="border-b border-border bg-[var(--code-head)] px-3 py-1.5 text-xs font-semibold text-muted">
          Thực tế (Actual)
        </div>
        <div
          style={NO_LIGATURES_STYLE}
          className="max-h-72 overflow-auto font-mono text-[13px] leading-relaxed"
        >
          {rows.map((row) => (
            <div
              key={`act-${row.lineNo}`}
              className={`flex gap-2 px-2.5 py-0.5 whitespace-pre ${
                row.same
                  ? ""
                  : row.actual !== null
                    ? "bg-err-soft text-err"
                    : "bg-err-soft/70 text-err"
              }`}
            >
              <span className="w-5 shrink-0 select-none text-right text-[0.72rem] opacity-55">
                {row.lineNo}
              </span>
              <span className="min-w-0 flex-1 break-all">
                {row.actual === null ? "∅ (không có dòng này)" : row.actual || " "}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function TestGraderPanel({
  testCases,
  gradeResult,
  isRunning,
  currentTestIndex,
  onRunGrade,
  onLoadTestToSandbox,
}: TestGraderPanelProps) {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Auto-expand the first failing test case when new grade results arrive
  useEffect(() => {
    if (!gradeResult || gradeResult.results.length === 0) return;
    const firstFailed = gradeResult.results.find((r) => !r.passed);
    if (firstFailed) {
      setExpandedIds({ [firstFailed.testId]: true });
    } else if (gradeResult.results[0]) {
      setExpandedIds({ [gradeResult.results[0].testId]: false });
    }
  }, [gradeResult]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  if (testCases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 p-6 text-center text-sm text-muted">
        <FileCheck2 className="h-7 w-7 opacity-40" />
        <p className="m-0 font-medium text-ink">Chưa có bộ test tự chấm cho bài này</p>
        <p className="m-0 max-w-sm text-xs text-muted">
          Bạn có thể dùng chế độ Sandbox để tự nhập <code>stdin</code> / tệp ảo{" "}
          <code>dt1.txt</code>, hoặc chọn 1 trong 4 bài mẫu CT175 ở thanh công cụ phía trên.
        </p>
      </div>
    );
  }

  const resultById = new Map<string, TestCaseGradeResult>();
  if (gradeResult) {
    for (const r of gradeResult.results) {
      resultById.set(r.testId, r);
    }
  }

  const allPassed =
    gradeResult !== null &&
    gradeResult.ok &&
    gradeResult.totalCount > 0 &&
    gradeResult.passedCount === gradeResult.totalCount;

  return (
    <div className="flex flex-col gap-3.5 p-3.5">
      {/* Summary Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-sm)] border border-border bg-surface-alt/70 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {gradeResult ? (
            gradeResult.stage === "compile" && !gradeResult.ok ? (
              <span className="tag tag-err">
                <XCircle className="h-3.5 w-3.5" />
                Lỗi biên dịch
              </span>
            ) : gradeResult.timedOut ? (
              <span className="tag tag-warn">
                <Clock className="h-3.5 w-3.5" />
                Time Limit Exceeded
              </span>
            ) : allPassed ? (
              <span className="tag tag-mastered">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Đạt {gradeResult.passedCount}/{gradeResult.totalCount} test
              </span>
            ) : (
              <span className="tag tag-err">
                <XCircle className="h-3.5 w-3.5" />
                Đạt {gradeResult.passedCount}/{gradeResult.totalCount} test
              </span>
            )
          ) : (
            <span className="tag">
              {testCases.length} test case sẵn sàng
            </span>
          )}

          {gradeResult && gradeResult.compileTimeMs > 0 && (
            <span className="text-muted">
              Biên dịch 1 lần: {Math.round(gradeResult.compileTimeMs)} ms
            </span>
          )}

          {isRunning && currentTestIndex !== undefined && (
            <span className="font-medium text-brand">
              Đang chấm test {currentTestIndex}/{testCases.length}...
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onRunGrade}
          disabled={isRunning}
          className="btn btn-sm btn-brand"
        >
          <Play className="h-3.5 w-3.5" />
          Chấm lại ({testCases.length} test)
        </button>
      </div>

      {/* Progress Bar when graded */}
      {gradeResult && gradeResult.ok && gradeResult.totalCount > 0 && (
        <progress
          value={gradeResult.passedCount}
          max={gradeResult.totalCount}
          aria-label="Tỉ lệ test đạt"
        />
      )}

      {/* Compile Error or Timeout Banner */}
      {gradeResult && !gradeResult.ok && (gradeResult.diagnostics || gradeResult.error) && (
        <div className="rounded-[var(--radius-sm)] border border-err/30 bg-err-soft p-3 text-xs text-err">
          <div className="mb-1 flex items-center gap-1.5 font-semibold">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              {gradeResult.timedOut
                ? "Chương trình vượt quá giới hạn thời gian chạy"
                : gradeResult.stage === "compile"
                  ? "Không thể chấm test do lỗi biên dịch Clang"
                  : "Lỗi khi chấm test"}
            </span>
          </div>
          <pre
            style={NO_LIGATURES_STYLE}
            className="m-0 max-h-72 overflow-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed"
          >
            {gradeResult.diagnostics || gradeResult.error}
          </pre>
        </div>
      )}

      {/* Per-Test Cards */}
      <div className="flex flex-col gap-2">
        {testCases.map((tc, index) => {
          const res = resultById.get(tc.id);
          const isOpen = !!expandedIds[tc.id];
          const normWs = tc.normalizeWhitespace !== false;

          return (
            <div
              key={tc.id}
              className={`overflow-hidden rounded-[var(--radius-sm)] border bg-surface transition-colors ${
                res
                  ? res.passed
                    ? "border-ok/35"
                    : "border-err/40"
                  : "border-border"
              }`}
            >
              <button
                type="button"
                onClick={() => toggleExpand(tc.id)}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs hover:bg-surface-alt/60 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-2">
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted" />
                  )}
                  <span className="font-mono text-[0.72rem] text-muted">
                    #{index + 1}
                  </span>
                  <span className="truncate font-medium text-ink">{tc.name}</span>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {res && (
                    <span className="font-mono text-[0.72rem] text-muted">
                      {res.durationMs.toFixed(1)} ms
                    </span>
                  )}
                  {res ? (
                    res.passed ? (
                      <span className="tag tag-mastered">
                        <CheckCircle2 className="h-3 w-3" />
                        PASS
                      </span>
                    ) : (
                      <span className="tag tag-err">
                        <XCircle className="h-3 w-3" />
                        FAIL
                      </span>
                    )
                  ) : (
                    <span className="tag">Chưa chạy</span>
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="flex flex-col gap-2.5 border-t border-border bg-bg/40 p-3 text-xs">
                  {tc.description && (
                    <p className="m-0 text-muted">{tc.description}</p>
                  )}

                  {/* Inputs preview */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-muted">
                      Dữ liệu đầu vào
                    </span>
                    {onLoadTestToSandbox && (
                      <button
                        type="button"
                        onClick={() => onLoadTestToSandbox(tc)}
                        className="inline-flex items-center gap-1 rounded border border-border bg-surface px-2 py-0.5 text-[0.72rem] font-medium text-brand hover:bg-brand-soft cursor-pointer"
                      >
                        <span>Nạp vào Sandbox</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>

                  {tc.stdin && (
                    <div className="overflow-hidden rounded border border-border bg-[var(--code-bg)]">
                      <div className="border-b border-border bg-[var(--code-head)] px-2.5 py-1 font-mono text-xs text-muted">
                        stdin
                      </div>
                      <pre
                        style={NO_LIGATURES_STYLE}
                        className="m-0 max-h-48 overflow-auto p-2.5 font-mono text-[13px] leading-relaxed text-ink"
                      >
                        {tc.stdin}
                      </pre>
                    </div>
                  )}

                  {tc.files && Object.keys(tc.files).length > 0 && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      {Object.entries(tc.files).map(([fname, fcontent]) => (
                        <div
                          key={fname}
                          className="overflow-hidden rounded border border-border bg-[var(--code-bg)]"
                        >
                          <div className="border-b border-border bg-[var(--code-head)] px-2.5 py-1 font-mono text-xs text-muted">
                            Tệp ảo: {fname}
                          </div>
                          <pre
                            style={NO_LIGATURES_STYLE}
                            className="m-0 max-h-48 overflow-auto p-2.5 font-mono text-[13px] leading-relaxed text-ink"
                          >
                            {fcontent}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Runtime Error / Non-zero exit */}
                  {res && (res.runtimeError || res.exitCode !== 0) && (
                    <div className="rounded border border-err/30 bg-err-soft px-2.5 py-2 font-mono text-xs text-err">
                      {res.runtimeError
                        ? `Lỗi thực thi: ${res.runtimeError}`
                        : `Chương trình thoát với mã lỗi (exit code): ${res.exitCode}`}
                    </div>
                  )}

                  {/* Stdout comparison */}
                  {tc.expectedStdout !== undefined && (
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold text-muted">
                        So sánh stdout{" "}
                        {res ? (res.stdoutMatched ? "(Khớp)" : "(Sai khác)") : ""}
                      </span>
                      {res ? (
                        <OutputDiffView
                          expected={tc.expectedStdout}
                          actual={res.actualStdout}
                          normalizeWhitespace={normWs}
                        />
                      ) : (
                        <pre
                          style={NO_LIGATURES_STYLE}
                          className="m-0 max-h-52 overflow-auto rounded border border-border bg-[var(--code-bg)] p-2.5 font-mono text-[13px] leading-relaxed text-ink"
                        >
                          {tc.expectedStdout}
                        </pre>
                      )}
                    </div>
                  )}

                  {/* Expected virtual output files comparison */}
                  {res && res.fileChecks.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {res.fileChecks.map((fc) => (
                        <div key={fc.filename} className="flex flex-col gap-1">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-muted">
                              Tệp đầu ra{" "}
                              <code className="font-mono">{fc.filename}</code>
                            </span>
                            <span
                              className={`tag ${fc.passed ? "tag-mastered" : "tag-err"}`}
                            >
                              {fc.passed ? "Khớp" : "Sai khác"}
                            </span>
                          </div>
                          {fc.actual === null ? (
                            <div className="rounded border border-err/30 bg-err-soft px-2.5 py-1.5 text-xs text-err">
                              Chương trình không tạo ra tệp{" "}
                              <code className="font-mono">{fc.filename}</code>.
                            </div>
                          ) : (
                            <OutputDiffView
                              expected={fc.expected}
                              actual={fc.actual}
                              normalizeWhitespace={normWs}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Unrun expectedFiles preview */}
                  {!res && tc.expectedFiles && Object.keys(tc.expectedFiles).length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      {Object.entries(tc.expectedFiles).map(([fname, fexpected]) => (
                        <div
                          key={fname}
                          className="overflow-hidden rounded border border-border bg-[var(--code-bg)]"
                        >
                          <div className="border-b border-border bg-[var(--code-head)] px-2 py-0.5 font-mono text-[0.7rem] text-muted">
                            Tệp mong đợi: {fname}
                          </div>
                          <pre
                            style={NO_LIGATURES_STYLE}
                            className="m-0 max-h-48 overflow-auto p-2.5 font-mono text-[13px] leading-relaxed text-ink"
                          >
                            {fexpected}
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Stderr if any */}
                  {res && res.stderr.trim() && (
                    <div className="overflow-hidden rounded border border-warn/30 bg-warn-soft">
                      <div className="border-b border-warn/25 px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-warn">
                        stderr
                      </div>
                      <pre
                        style={NO_LIGATURES_STYLE}
                        className="m-0 max-h-48 overflow-auto p-2.5 font-mono text-[13px] leading-relaxed text-warn"
                      >
                        {res.stderr}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
