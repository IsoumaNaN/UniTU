import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import {
  Download,
  FileCode2,
  FileText,
  Play,
  Plus,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import type { CCompileMode } from "@/lib/cRunner";

export interface VirtualFileTabsProps {
  files: Record<string, string>;
  activeFile: string;
  entryFile?: string | null;
  compileMode?: CCompileMode;
  highlightedFiles: Record<string, "created" | "modified">;
  onSelectFile: (filename: string) => void;
  onAddFile: (filename: string, initialContent?: string) => string | null;
  onDeleteFile: (filename: string) => void;
  onUploadFiles: (uploaded: Record<string, string>) => void;
  onDownloadActiveFile: () => void;
}

const NO_LIGATURES_STYLE = {
  fontVariantLigatures: "none",
  fontFeatureSettings: '"liga" 0, "calt" 0',
} as const;

function suggestNextFileName(files: Record<string, string>): string {
  if (files["dt1.txt"] === undefined) return "dt1.txt";
  for (let i = 2; i <= 99; i++) {
    const candidate = `main${i}.c`;
    if (files[candidate] === undefined) return candidate;
  }
  return "bai_moi.c";
}

function isCodeFile(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.endsWith(".c") || lower.endsWith(".h");
}

function sortWorkspaceFiles(names: string[]): string[] {
  return [...names].sort((a, b) => {
    if (a === "main.c") return -1;
    if (b === "main.c") return 1;
    const aCode = isCodeFile(a);
    const bCode = isCodeFile(b);
    if (aCode !== bCode) return aCode ? -1 : 1;
    return a.localeCompare(b);
  });
}

export function VirtualFileTabs({
  files,
  activeFile,
  entryFile,
  compileMode = "active",
  highlightedFiles,
  onSelectFile,
  onAddFile,
  onDeleteFile,
  onUploadFiles,
  onDownloadActiveFile,
}: VirtualFileTabsProps) {
  const [adding, setAdding] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [addError, setAddError] = useState<string | null>(null);
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const fileNames = sortWorkspaceFiles(Object.keys(files));

  const handleOpenAdd = () => {
    setAdding(true);
    setAddError(null);
    setNewFileName(suggestNextFileName(files));
  };

  const handleSubmitAdd = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newFileName.trim();
    const err = onAddFile(trimmed);
    if (err) {
      setAddError(err);
      return;
    }
    setAdding(false);
    setNewFileName("");
    setAddError(null);
  };

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files;
    if (!selected || selected.length === 0) return;

    const loaded: Record<string, string> = {};
    for (const file of Array.from(selected)) {
      try {
        const text = await file.text();
        loaded[file.name] = text;
      } catch {
        // skip unreadable file
      }
    }

    if (Object.keys(loaded).length > 0) {
      onUploadFiles(loaded);
    }
    e.target.value = "";
  };

  return (
    <div className="border-b border-border bg-[var(--code-head)]">
      <div className="flex flex-wrap items-center justify-between gap-2 px-2 py-1.5">
        <div
          className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto pb-0.5"
          role="tablist"
          aria-label="Tệp trong không gian làm việc ảo"
        >
          {fileNames.map((name) => {
            const isActive = name === activeFile;
            const highlightKind = highlightedFiles[name];
            const isMain = name === "main.c";
            const isCSource = name.toLowerCase().endsWith(".c");
            const isEntryFile =
              compileMode === "active" && isCSource && entryFile === name;
            const isLinkedAllC = compileMode === "all" && isCSource;

            return (
              <div
                key={name}
                className={`group flex shrink-0 items-center rounded-[var(--radius-sm)] border text-xs transition-colors ${
                  isActive
                    ? "border-border-strong bg-surface text-ink font-semibold shadow-xs"
                    : "border-transparent bg-transparent text-muted hover:bg-surface-alt hover:text-ink"
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectFile(name)}
                  style={NO_LIGATURES_STYLE}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 font-mono text-[0.82rem] cursor-pointer"
                >
                  {isCodeFile(name) ? (
                    <FileCode2 className="h-3.5 w-3.5 shrink-0 text-brand" />
                  ) : (
                    <FileText className="h-3.5 w-3.5 shrink-0 text-muted" />
                  )}
                  <span>{name}</span>
                  {isEntryFile && (
                    <span
                      className="inline-flex items-center gap-0.5 rounded border border-brand/30 bg-brand-soft px-1.5 py-0.5 font-sans text-[0.64rem] font-semibold leading-none text-brand"
                      title={`Tệp nguồn .c đầu vào sẽ được biên dịch khi bấm Chạy (${name})`}
                    >
                      <Play className="h-2.5 w-2.5 fill-current" />
                      Entry
                    </span>
                  )}
                  {isLinkedAllC && (
                    <span
                      className="inline-flex items-center rounded border border-border-strong bg-surface-alt px-1.5 py-0.5 font-sans text-[0.64rem] font-medium leading-none text-muted"
                      title={`Biên dịch & liên kết cùng tất cả tệp .c (${name})`}
                    >
                      Gộp
                    </span>
                  )}
                  {highlightKind && (
                    <span
                      className={`inline-flex items-center gap-0.5 rounded px-1 py-0.25 text-[0.64rem] font-sans font-semibold leading-tight ${
                        highlightKind === "created"
                          ? "bg-ok-soft text-ok border border-ok/25"
                          : "bg-brand-soft text-brand border border-brand/25"
                      }`}
                      title={
                        highlightKind === "created"
                          ? "Tệp mới vừa được chương trình C tạo ra"
                          : "Tệp vừa được chương trình C ghi cập nhật"
                      }
                    >
                      <Sparkles className="h-2.5 w-2.5" />
                      {highlightKind === "created" ? "Mới" : "Đã ghi"}
                    </span>
                  )}
                </button>

                {!isMain && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteFile(name);
                    }}
                    className="mr-1 rounded p-0.5 text-muted opacity-70 transition-opacity hover:bg-err-soft hover:text-err hover:opacity-100 cursor-pointer"
                    title={`Xóa tệp ${name}`}
                    aria-label={`Xóa tệp ${name}`}
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}

          {!adding && (
            <button
              type="button"
              onClick={handleOpenAdd}
              className="ml-0.5 inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-sm)] border border-dashed border-border-strong px-2 py-1 text-xs font-medium text-muted hover:border-brand hover:bg-surface hover:text-brand cursor-pointer"
              title="Thêm tệp mới (.c, .h, .txt)"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>File</span>
            </button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <input
            ref={uploadInputRef}
            type="file"
            accept=".c,.h,.txt,.in,.out,.dat"
            multiple
            className="hidden"
            onChange={handleFileInputChange}
          />
          <button
            type="button"
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface px-2 py-1 text-xs font-medium text-muted hover:border-border-strong hover:text-ink cursor-pointer"
            title="Tải tệp .c / .h / .txt từ máy tính vào Virtual FS"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tải lên</span>
          </button>
          <button
            type="button"
            onClick={onDownloadActiveFile}
            className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-border bg-surface px-2 py-1 text-xs font-medium text-muted hover:border-border-strong hover:text-ink cursor-pointer"
            title={`Tải tệp đang mở (${activeFile}) về máy`}
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Tải về</span>
          </button>
        </div>
      </div>

      {adding && (
        <form
          onSubmit={handleSubmitAdd}
          className="flex flex-wrap items-center gap-2 border-t border-border bg-surface px-3 py-2 text-xs"
        >
          <label htmlFor="c-ide-new-file" className="font-medium text-muted">
            Tên tệp mới:
          </label>
          <input
            id="c-ide-new-file"
            type="text"
            autoFocus
            value={newFileName}
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => {
              setNewFileName(e.target.value);
              setAddError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                e.stopPropagation();
                setAdding(false);
                setAddError(null);
              }
            }}
            placeholder="vd: main2.c, dt1.txt, graph.h"
            style={NO_LIGATURES_STYLE}
            className="min-w-[190px] flex-1 rounded-[var(--radius-sm)] border border-border-strong bg-bg px-2.5 py-1 font-mono text-xs text-ink"
          />
          <button type="submit" className="btn btn-sm btn-brand">
            Tạo tệp
          </button>
          <button
            type="button"
            onClick={() => {
              setAdding(false);
              setAddError(null);
            }}
            className="btn btn-sm btn-ghost"
          >
            Hủy
          </button>
          {addError && (
            <span className="w-full text-xs font-medium text-err">{addError}</span>
          )}
        </form>
      )}
    </div>
  );
}
