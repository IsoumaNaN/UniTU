import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Download, RotateCcw, Upload, X } from "lucide-react";
import { useTheme, type FontSize, type ThemePreference } from "@/store/themeStore";
import { useProgress } from "@/store/progressStore";
import type { SubjectId } from "@/types/study";
import { downloadTextFile } from "@/components/study/utils";

export interface SettingsDialogProps {
  open: boolean;
  onClose: () => void;
  activeSubjectId?: SubjectId;
  activeSubjectLabel?: string;
}

const THEME_OPTIONS: { value: ThemePreference; title: string; sub: string }[] = [
  { value: "system", title: "Hệ thống", sub: "Theo OS" },
  { value: "light", title: "Sáng", sub: "Nền giấy sạch" },
  { value: "dark", title: "Tối", sub: "Carbon dịu mắt" },
];

const FONT_OPTIONS: { value: FontSize; label: string }[] = [
  { value: "sm", label: "Nhỏ" },
  { value: "md", label: "Vừa" },
  { value: "lg", label: "Lớn" },
];

export function SettingsDialog({
  open,
  onClose,
  activeSubjectId,
  activeSubjectLabel,
}: SettingsDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { theme, systemTheme, fontSize, setTheme, setFontSize } = useTheme();
  const {
    exportSubjectJson,
    importSubjectJson,
    resetSubjectProgress,
    exportAllJson,
    importAllJson,
    resetAllProgress,
  } = useProgress();

  const [statusMsg, setStatusMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState<"subject" | "all" | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setStatusMsg(null);
      setConfirmReset(null);
      if (!dialog.open) {
        if (typeof dialog.showModal === "function") {
          dialog.showModal();
        } else {
          dialog.setAttribute("open", "");
        }
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDialogElement>) => {
    if (e.target === dialogRef.current) {
      onClose();
    }
  };

  const handleExport = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    if (activeSubjectId) {
      const json = exportSubjectJson(activeSubjectId);
      downloadTextFile(`unitu-${activeSubjectId}-${stamp}.json`, json, "application/json");
      setStatusMsg({ kind: "ok", text: `Đã xuất tiến độ ${activeSubjectLabel || activeSubjectId.toUpperCase()}.` });
    } else {
      const json = exportAllJson();
      downloadTextFile(`unitu-all-progress-${stamp}.json`, json, "application/json");
      setStatusMsg({ kind: "ok", text: "Đã xuất toàn bộ tiến độ 5 môn học." });
    }
  };

  const handleExportAll = () => {
    const stamp = new Date().toISOString().slice(0, 10);
    const json = exportAllJson();
    downloadTextFile(`unitu-all-progress-${stamp}.json`, json, "application/json");
    setStatusMsg({ kind: "ok", text: "Đã xuất sao lưu tổng hợp 5 môn học." });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const text = await file.text();
      if (activeSubjectId) {
        const res = importSubjectJson(activeSubjectId, text);
        if (res.ok) {
          setStatusMsg({ kind: "ok", text: `Đã nhập tiến độ cho ${activeSubjectLabel || activeSubjectId.toUpperCase()}.` });
          return;
        }
      }
      const allRes = importAllJson(text);
      if (allRes.ok) {
        setStatusMsg({
          kind: "ok",
          text: `Đã khôi phục tiến độ cho ${allRes.importedSubjects.length} môn học.`,
        });
      } else {
        setStatusMsg({ kind: "err", text: allRes.error || "Không thể nhập tệp JSON." });
      }
    } catch {
      setStatusMsg({ kind: "err", text: "Không đọc được tệp sao lưu." });
    }
  };

  const handleConfirmReset = () => {
    if (confirmReset === "subject" && activeSubjectId) {
      resetSubjectProgress(activeSubjectId);
      setStatusMsg({ kind: "ok", text: `Đã xóa tiến độ môn ${activeSubjectLabel || activeSubjectId.toUpperCase()}.` });
    } else if (confirmReset === "all") {
      resetAllProgress();
      setStatusMsg({ kind: "ok", text: "Đã đặt lại toàn bộ tiến độ học tập." });
    }
    setConfirmReset(null);
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={handleBackdropClick}
      aria-labelledby="unitu-settings-title"
      className="m-auto w-[min(500px,calc(100vw-2rem))] rounded-[10px] border border-border-strong bg-surface p-0 text-ink shadow-xl backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3.5">
        <h2 id="unitu-settings-title" className="m-0 text-base font-semibold">
          Cài đặt giao diện &amp; Dữ liệu
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng cài đặt"
          className="btn btn-ghost btn-sm !min-h-8 !px-2"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Chế độ màu (đồng bộ tất cả môn)
          </legend>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {THEME_OPTIONS.map((opt) => {
              const checked = theme === opt.value;
              const subText =
                opt.value === "system"
                  ? systemTheme === "dark"
                    ? "Đang: Tối"
                    : "Đang: Sáng"
                  : opt.sub;
              return (
                <label
                  key={opt.value}
                  className={`flex cursor-pointer flex-col gap-0.5 rounded-[6px] border p-2.5 transition-colors ${
                    checked
                      ? "border-brand bg-brand-soft"
                      : "border-border bg-surface hover:border-border-strong"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="unitu-theme-pref"
                      value={opt.value}
                      checked={checked}
                      onChange={() => setTheme(opt.value)}
                      className="m-0"
                    />
                    <span className="text-sm font-semibold">{opt.title}</span>
                  </div>
                  <span className="pl-5 text-xs text-muted">{subText}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <fieldset className="m-0 border-0 p-0">
          <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Cỡ chữ đọc bài
          </legend>
          <div className="flex flex-wrap gap-2">
            {FONT_OPTIONS.map((opt) => {
              const checked = fontSize === opt.value;
              return (
                <label
                  key={opt.value}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-[6px] border px-3 py-1.5 text-sm font-medium transition-colors ${
                    checked
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border bg-surface text-ink hover:border-border-strong"
                  }`}
                >
                  <input
                    type="radio"
                    name="unitu-font-size"
                    value={opt.value}
                    checked={checked}
                    onChange={() => setFontSize(opt.value)}
                    className="m-0"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="space-y-2.5 border-t border-border pt-4">
          <div className="text-xs font-semibold uppercase tracking-wide text-muted">
            Sao lưu &amp; Khôi phục tiến độ (JSON · Tương thích v1)
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              {activeSubjectId ? `Xuất ${activeSubjectLabel || activeSubjectId.toUpperCase()}` : "Xuất JSON 5 môn"}
            </button>
            {activeSubjectId && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleExportAll}>
                <Download className="h-3.5 w-3.5" />
                Xuất tất cả 5 môn
              </button>
            )}
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-3.5 w-3.5" />
              Nhập JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {activeSubjectId && (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => setConfirmReset("subject")}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xóa tiến độ môn này
              </button>
            )}
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => setConfirmReset("all")}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Đặt lại tất cả môn
            </button>
          </div>

          {confirmReset && (
            <div className="callout callout-err mt-2 flex flex-col gap-2">
              <p className="m-0 text-sm">
                {confirmReset === "subject"
                  ? `Xác nhận xóa toàn bộ tiến độ của ${activeSubjectLabel || activeSubjectId?.toUpperCase()}? Hành động này không thể hoàn tác.`
                  : "Xác nhận đặt lại toàn bộ tiến độ của cả 5 môn học? Nên xuất JSON trước khi xóa."}
              </p>
              <div className="flex gap-2">
                <button type="button" className="btn btn-danger btn-sm" onClick={handleConfirmReset}>
                  Xác nhận xóa
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setConfirmReset(null)}
                >
                  Hủy
                </button>
              </div>
            </div>
          )}

          {statusMsg && (
            <p
              role="status"
              className={`m-0 text-xs font-medium ${
                statusMsg.kind === "ok" ? "text-ok" : "text-err"
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end border-t border-border px-5 py-3">
        <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
          Xong
        </button>
      </div>
    </dialog>
  );
}
