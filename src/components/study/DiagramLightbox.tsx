import { useEffect, useRef, useState } from "react";
import { Maximize2, Minus, Plus, RotateCcw, X } from "lucide-react";
import type { DiagramEntry } from "@/types/study";

export interface DiagramLightboxProps {
  diagram: DiagramEntry | null;
  onClose: () => void;
}

export function DiagramLightbox({ diagram, onClose }: DiagramLightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(100);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (diagram) {
      setZoom(100);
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
  }, [diagram]);

  const adjustZoom = (delta: number) => {
    setZoom((z) => Math.min(240, Math.max(60, z + delta)));
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
      aria-labelledby="diagram-lightbox-title"
      className="m-auto max-h-[92vh] w-[min(1440px,calc(100vw-2rem))] overflow-hidden rounded-[10px] border border-border-strong bg-surface p-0 text-ink shadow-2xl backdrop:bg-black/60"
    >
      {diagram && (
        <div className="flex max-h-[92vh] flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
            <h3 id="diagram-lightbox-title" className="m-0 text-sm font-semibold">
              {diagram.title || "Sơ đồ trực quan"}
            </h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="btn btn-secondary btn-sm !min-h-8 !px-2"
                aria-label="Thu nhỏ"
                onClick={() => adjustZoom(-20)}
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm !min-h-8 min-w-[56px] font-mono text-xs"
                onClick={() => setZoom(100)}
                title="Đặt lại 100%"
              >
                {zoom}%
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm !min-h-8 !px-2"
                aria-label="Phóng to"
                onClick={() => adjustZoom(20)}
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm !min-h-8 !px-2"
                aria-label="Đặt lại tỷ lệ"
                onClick={() => setZoom(100)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm !min-h-8 !px-2"
                aria-label="Đóng"
                onClick={onClose}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto bg-bg p-5">
            <div
              className="diagram-stage-wrap mx-auto w-full transition-[width] duration-150"
              style={{ width: `${zoom}%` }}
              dangerouslySetInnerHTML={{ __html: diagram.svg }}
            />
          </div>

          {diagram.caption && (
            <div className="border-t border-border bg-surface-alt px-4 py-2.5 text-xs text-muted">
              {diagram.caption}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

export interface DiagramCardProps {
  diagram: DiagramEntry;
  className?: string;
}

export function DiagramCard({ diagram, className = "" }: DiagramCardProps) {
  const [open, setOpen] = useState(false);

  if (!diagram?.svg) return null;

  return (
    <>
      <figure className={`diagram-box m-0 w-full ${className}`}>
        <div className="flex items-center justify-between gap-2 border-b border-border bg-surface-alt px-4 py-2.5">
          <span className="text-[13px] font-semibold text-ink">
            {diagram.title || "Sơ đồ trực quan"}
          </span>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="btn btn-ghost btn-sm !min-h-7 !px-2 text-xs"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            <span>Phóng to</span>
          </button>
        </div>
        <div
          role="button"
          tabIndex={0}
          onClick={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen(true);
            }
          }}
          title="Nhấn để phóng to sơ đồ"
          className="diagram-stage-wrap w-full cursor-zoom-in p-4 sm:p-5"
          dangerouslySetInnerHTML={{ __html: diagram.svg }}
        />
        {diagram.caption && (
          <figcaption className="border-t border-border bg-surface-alt/60 px-4 py-2.5 text-xs leading-relaxed text-muted">
            {diagram.caption}
          </figcaption>
        )}
      </figure>
      <DiagramLightbox diagram={open ? diagram : null} onClose={() => setOpen(false)} />
    </>
  );
}
