import { Navigate, Route, Routes } from "react-router-dom";
import { useTheme } from "@/store/themeStore";

function FoundationPlaceholder() {
  const { theme, resolvedTheme, cycleTheme } = useTheme();

  return (
    <main className="container-academic flex flex-1 flex-col items-start justify-center gap-4 py-12">
      <span className="tag tag-primary font-mono">UniTU v2 Foundation</span>
      <h1 className="text-2xl font-bold tracking-tight">
        UniTU — Không gian học &amp; ôn thi ĐH Cần Thơ
      </h1>
      <p className="max-w-xl text-sm text-muted">
        Vite + React 19 + TypeScript + Tailwind CSS v4 foundation ready for Wave 2 modules.
      </p>
      <button type="button" className="btn btn-secondary btn-sm" onClick={cycleTheme}>
        Giao diện: {theme} ({resolvedTheme})
      </button>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<FoundationPlaceholder />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
