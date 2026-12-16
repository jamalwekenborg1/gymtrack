"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export default function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center" role="dialog" aria-modal="true" aria-label={title}>
      <button className="absolute inset-0 bg-black/70 animate-fade-in" onClick={onClose} aria-label="Sluiten" />
      <div className="safe-bottom relative flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-3xl border border-line bg-surface animate-slide-up">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-surface-3" />
        <div className="flex items-center justify-between px-5 pb-3 pt-3">
          <h2 className="font-display text-2xl font-bold uppercase italic tracking-wide">{title}</h2>
          <button onClick={onClose} className="rounded-full bg-surface-2 p-2 text-soft" aria-label="Sluiten">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">{children}</div>
        {footer && <div className="border-t border-line px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}
