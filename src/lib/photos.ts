"use client";

/**
 * Foto's bij uitgevoerde oefeningen (per training + oefening).
 * Opgeslagen in IndexedDB, los van `gymtrack:v1`: foto's zijn te groot voor
 * localStorage en mogen je trainingsgegevens nooit in gevaar brengen.
 */
import { useMemo, useSyncExternalStore } from "react";

const DB_NAME = "gymtrack-photos";
const STORE = "photos";
const MAX_SIDE = 1280;
const QUALITY = 0.82;

type PhotoRecord = { id: string; workoutId: string; exerciseId: string; blob: Blob; createdAt: number };
export type Photo = { id: string; workoutId: string; exerciseId: string; createdAt: number; url: string };

let dbPromise: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      if (typeof indexedDB === "undefined") return reject(new Error("Foto's opslaan wordt niet ondersteund in deze browser."));
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    dbPromise.catch(() => (dbPromise = null));
  }
  return dbPromise;
}

function run<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T> | void): Promise<T | undefined> {
  return db().then(
    (d) =>
      new Promise<T | undefined>((resolve, reject) => {
        const t = d.transaction(STORE, mode);
        const req = fn(t.objectStore(STORE));
        t.oncomplete = () => resolve(req ? req.result : undefined);
        t.onerror = () => reject(t.error);
        t.onabort = () => reject(t.error ?? new Error("Opslaan mislukt. Is je opslag vol?"));
      }),
  );
}

/* ---------- in-memory lijst met object-URL's + abonnees ---------- */

let photos: Photo[] = [];
let loaded = false;
let loading = false;
const listeners = new Set<() => void>();
const set = (next: Photo[]) => {
  photos = next;
  listeners.forEach((l) => l());
};

function load() {
  if (loaded || loading || typeof window === "undefined") return;
  loading = true;
  run<PhotoRecord[]>("readonly", (s) => s.getAll() as IDBRequest<PhotoRecord[]>)
    .then((rows) => {
      const list = (rows ?? [])
        .filter((r) => r?.blob && r.workoutId && r.exerciseId)
        .map((r) => ({ id: r.id, workoutId: r.workoutId, exerciseId: r.exerciseId, createdAt: r.createdAt, url: URL.createObjectURL(r.blob) }));
      loaded = true;
      set([...photos.filter((p) => !list.some((l) => l.id === p.id)), ...list]);
    })
    .catch(() => {
      loaded = true;
      set(photos);
    })
    .finally(() => (loading = false));
}

function subscribe(l: () => void) {
  listeners.add(l);
  load();
  return () => {
    listeners.delete(l);
  };
}

const EMPTY: Photo[] = [];
export function useAllPhotos(): Photo[] {
  return useSyncExternalStore(subscribe, () => photos, () => EMPTY);
}

/** De foto bij een oefening in een training (één per oefening; de nieuwste telt). */
export function usePhoto(workoutId: string, exerciseId: string): Photo | undefined {
  const all = useAllPhotos();
  return useMemo(
    () =>
      all
        .filter((p) => p.workoutId === workoutId && p.exerciseId === exerciseId)
        .sort((a, b) => b.createdAt - a.createdAt)[0],
    [all, workoutId, exerciseId],
  );
}

/* ---------- verkleinen ---------- */

function loadImage(file: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Deze foto kan niet worden gelezen. Probeer een JPG of PNG."));
    };
    img.src = url;
  });
}

/** Verkleint naar max. 1280 px en comprimeert naar JPEG (de browser past de EXIF-oriëntatie toe). */
async function compressImage(file: Blob): Promise<Blob> {
  const img = await loadImage(file);
  const scale = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * scale));
  const h = Math.max(1, Math.round(img.naturalHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(img, 0, 0, w, h);
  const out = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", QUALITY));
  return out ?? file;
}

/* ---------- acties ---------- */

/** Slaat de foto op bij deze oefening in deze training; een bestaande foto wordt vervangen. */
export async function setPhoto(workoutId: string, exerciseId: string, file: Blob): Promise<void> {
  if (file.type && !file.type.startsWith("image/")) throw new Error("Kies een foto.");
  const blob = await compressImage(file);
  const rec: PhotoRecord = {
    id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`,
    workoutId,
    exerciseId,
    blob,
    createdAt: Date.now(),
  };
  const old = photos.filter((p) => p.workoutId === workoutId && p.exerciseId === exerciseId);
  await run("readwrite", (s) => {
    old.forEach((p) => s.delete(p.id));
    s.put(rec);
  });
  old.forEach((p) => URL.revokeObjectURL(p.url));
  // Vraag de browser om foto's niet automatisch op te ruimen
  navigator.storage?.persist?.().catch(() => {});
  set([...photos.filter((p) => !old.includes(p)), { id: rec.id, workoutId, exerciseId, createdAt: rec.createdAt, url: URL.createObjectURL(blob) }]);
}

async function removeWhere(match: (p: Photo) => boolean): Promise<void> {
  const gone = photos.filter(match);
  if (gone.length === 0) return;
  await run("readwrite", (s) => {
    gone.forEach((p) => s.delete(p.id));
  }).catch(() => {});
  gone.forEach((p) => URL.revokeObjectURL(p.url));
  set(photos.filter((p) => !match(p)));
}

export const deletePhoto = (id: string) => removeWhere((p) => p.id === id);

/** Verwijdert alle foto's van een training, behalve die van `keep` (oefening-id's). */
export async function deleteWorkoutPhotos(workoutId: string, keep: string[] = []): Promise<void> {
  // Zorg dat ook nog niet geladen foto's meegenomen worden
  if (!loaded) {
    const rows = ((await run<PhotoRecord[]>("readonly", (s) => s.getAll() as IDBRequest<PhotoRecord[]>).catch(() => [])) ?? []) as PhotoRecord[];
    const ids = rows.filter((r) => r.workoutId === workoutId && !keep.includes(r.exerciseId)).map((r) => r.id);
    if (ids.length) await run("readwrite", (s) => ids.forEach((id) => s.delete(id))).catch(() => {});
  }
  await removeWhere((p) => p.workoutId === workoutId && !keep.includes(p.exerciseId));
}

export async function clearPhotos(): Promise<void> {
  await run("readwrite", (s) => s.clear()).catch(() => {});
  photos.forEach((p) => URL.revokeObjectURL(p.url));
  set([]);
}
