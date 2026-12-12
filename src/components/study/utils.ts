import type { SubjectId } from "@/types/study";

export function normalizeVN(str: string | null | undefined): string {
  return String(str ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function formatDateShort(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${dd}/${mm} ${hh}:${mi}`;
  } catch {
    return iso;
  }
}

export function shuffleArray<T>(arr: readonly T[]): T[] {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function getAnswerIndex(answer: number | string): number {
  if (typeof answer === "number" && Number.isFinite(answer)) {
    return answer;
  }
  const idx = "ABCDEF".indexOf(String(answer ?? "").trim().toUpperCase());
  return idx >= 0 ? idx : 0;
}

export function slugifyHeading(text: string, idx = 0): string {
  const base = normalizeVN(text)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `sec-${base || "muc"}-${idx}`;
}

export function detectCodeLanguage(
  filenameOrLang?: string,
  subjectId?: SubjectId,
): "c" | "java" | "bash" | "text" {
  const s = (filenameOrLang ?? "").toLowerCase().trim();
  if (s === "c" || s.endsWith(".c") || s.endsWith(".h")) return "c";
  if (s === "java" || s.endsWith(".java")) return "java";
  if (s === "sh" || s === "bash" || s === "shell") return "bash";
  if (s === "txt" || s === "text" || s.endsWith(".txt")) return "text";
  if (subjectId === "ct175") return "c";
  if (subjectId === "ct176") return "java";
  return "text";
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;inset:-9999px;opacity:0;";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function downloadTextFile(filename: string, content: string, mime = "text/plain;charset=utf-8"): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
