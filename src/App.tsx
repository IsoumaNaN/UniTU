import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { HomePage } from "@/pages/HomePage";

const LazySubjectWorkspace = lazy(() =>
  import("@/pages/SubjectWorkspace").then((m) => ({ default: m.SubjectWorkspace })),
);

function RouteLoadingFallback() {
  return (
    <div className="flex min-h-dvh items-center justify-center gap-2 text-sm text-muted">
      <Loader2 className="h-5 w-5 animate-spin text-brand" />
      <span>Đang tải không gian học tập...</span>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route
        path="/:subjectId"
        element={
          <Suspense fallback={<RouteLoadingFallback />}>
            <LazySubjectWorkspace />
          </Suspense>
        }
      />
      <Route
        path="/:subjectId/:tab"
        element={
          <Suspense fallback={<RouteLoadingFallback />}>
            <LazySubjectWorkspace />
          </Suspense>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
