"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Camera, Loader2, RefreshCw, Trash2, X } from "lucide-react";
import { deletePhoto, setPhoto, usePhoto, type Photo } from "@/lib/photos";

function usePhotoPicker(workoutId: string, exerciseId: string) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = (
    <input
      ref={inputRef}
      type="file"
      accept="image/*"
      className="hidden"
      data-testid={`photo-input-${exerciseId}`}
      onChange={async (e) => {
        const f = e.target.files?.[0];
        e.target.value = "";
        if (!f) return;
        setBusy(true);
        setError(null);
        try {
          await setPhoto(workoutId, exerciseId, f);
        } catch (err) {
          setError(err instanceof Error ? err.message : "Foto opslaan mislukt.");
        } finally {
          setBusy(false);
        }
      }}
    />
  );
  return { input, open: () => inputRef.current?.click(), busy, error };
}

/** Volledig scherm bekijken, met vervangen en verwijderen. */
function PhotoViewer({ photo, title, onClose, onReplace }: { photo: Photo; title: string; onClose: () => void; onReplace: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-black/95 animate-fade-in" role="dialog" aria-modal="true" aria-label={`Foto: ${title}`}>
      <div className="safe-top flex items-center gap-3 px-4 py-3">
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{title}</div>
          <div className="text-xs text-muted">
            {new Date(photo.createdAt).toLocaleString("nl-NL", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
          </div>
        </div>
        <button onClick={onClose} className="rounded-full bg-surface-2 p-2.5" aria-label="Sluiten">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex min-h-0 flex-1 items-center justify-center px-2" onClick={onClose}>
        <img src={photo.url} alt={`Foto bij ${title}`} className="max-h-full max-w-full rounded-2xl object-contain" />
      </div>
      <div className="safe-bottom grid grid-cols-2 gap-2 px-4 py-4">
        <button className="btn-ghost text-sm" onClick={onReplace}>
          <RefreshCw className="h-4 w-4" /> Vervangen
        </button>
        <button
          className="flex items-center justify-center gap-2 rounded-xl border border-danger/40 py-3 text-sm font-semibold text-danger"
          onClick={() => {
            if (!window.confirm("Deze foto verwijderen?")) return;
            deletePhoto(photo.id);
            onClose();
          }}
        >
          <Trash2 className="h-4 w-4" /> Verwijderen
        </button>
      </div>
    </div>,
    document.body,
  );
}

/**
 * Eén foto bij een uitgevoerde oefening.
 * - `card`: blok in de workoutmodus
 * - `inline`: kleine knop/miniatuur in lijsten (samenvatting, historie)
 */
export default function ExercisePhoto({
  workoutId,
  exerciseId,
  title,
  variant = "card",
}: {
  workoutId: string;
  exerciseId: string;
  title: string;
  variant?: "card" | "inline";
}) {
  const photo = usePhoto(workoutId, exerciseId);
  const { input, open, busy, error } = usePhotoPicker(workoutId, exerciseId);
  const [viewing, setViewing] = useState(false);

  const viewer = viewing && photo && (
    <PhotoViewer
      photo={photo}
      title={title}
      onClose={() => setViewing(false)}
      onReplace={() => {
        setViewing(false);
        open();
      }}
    />
  );

  if (variant === "inline") {
    return (
      <>
        {input}
        {photo ? (
          <button
            onClick={() => setViewing(true)}
            className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-line"
            aria-label={`Foto bij ${title} bekijken`}
          >
            <img src={photo.url} alt="" className="h-full w-full object-cover" />
          </button>
        ) : (
          <button
            onClick={open}
            disabled={busy}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-line text-muted"
            aria-label={`Foto toevoegen bij ${title}`}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
          </button>
        )}
        {error && <span className="sr-only" role="alert">{error}</span>}
        {viewer}
      </>
    );
  }

  return (
    <section className="card p-3" aria-label="Foto van deze oefening">
      {input}
      {photo ? (
        <div className="flex items-center gap-3">
          <button
            onClick={() => setViewing(true)}
            className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-line"
            aria-label={`Foto bij ${title} bekijken`}
          >
            <img src={photo.url} alt="" className="h-full w-full object-cover" />
          </button>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold">Foto opgeslagen</div>
            <div className="text-xs text-muted">Terug te zien in je historie.</div>
            <div className="mt-2 flex gap-2">
              <button className="flex items-center gap-1 rounded-lg bg-surface-2 px-3 py-1.5 text-xs font-semibold" onClick={open} disabled={busy}>
                {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Vervangen
              </button>
              <button
                className="flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-danger"
                onClick={() => window.confirm("Deze foto verwijderen?") && deletePhoto(photo.id)}
              >
                <Trash2 className="h-3.5 w-3.5" /> Verwijderen
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button className="flex w-full items-center gap-3 text-left" onClick={open} disabled={busy}>
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-lime">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-semibold">{busy ? "Foto opslaan…" : "Foto toevoegen"}</span>
            <span className="block text-xs text-muted">Leg deze oefening vast met een foto.</span>
          </span>
        </button>
      )}
      {error && (
        <p className="mt-2 text-xs text-danger" role="alert">
          {error}
        </p>
      )}
      {viewer}
    </section>
  );
}
