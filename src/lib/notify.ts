import { BASE } from "./basePath";
import type { Reminder } from "./reminders";

export type PermissionState = "granted" | "denied" | "default" | "unsupported";

export function notificationPermission(): PermissionState {
  if (typeof window === "undefined" || !("Notification" in window)) return "unsupported";
  return Notification.permission as PermissionState;
}

export async function requestPermission(): Promise<PermissionState> {
  if (notificationPermission() === "unsupported") return "unsupported";
  try {
    return (await Notification.requestPermission()) as PermissionState;
  } catch {
    return notificationPermission();
  }
}

/** Toon een melding via de service worker (vereist op Android), anders direct. */
export async function showNotification(rem: Pick<Reminder, "id" | "title" | "body" | "url">): Promise<boolean> {
  if (notificationPermission() !== "granted") return false;
  const options: NotificationOptions = {
    body: rem.body,
    tag: rem.id,
    icon: `${BASE}/icons/icon-192.png`,
    badge: `${BASE}/icons/icon-192.png`,
    data: { url: `${BASE}${rem.url}` },
  };
  try {
    if ("serviceWorker" in navigator) {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((r) => setTimeout(() => r(null), 3000)),
      ]);
      if (reg) {
        await reg.showNotification(rem.title, options);
        return true;
      }
    }
    new Notification(rem.title, options);
    return true;
  } catch {
    return false;
  }
}
