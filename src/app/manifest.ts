import type { MetadataRoute } from "next";
import { BASE } from "@/lib/basePath";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: `${BASE}/`,
    name: "GymTrack – Fitness & Voetbal Performance",
    short_name: "GymTrack",
    description: "Train slimmer: schema's, sets, rusttimer, progressie en voetbalperformance.",
    start_url: `${BASE}/`,
    scope: `${BASE}/`,
    display: "standalone",
    orientation: "portrait",
    background_color: "#09090b",
    theme_color: "#09090b",
    lang: "nl",
    categories: ["health", "fitness", "sports"],
    icons: [
      { src: `${BASE}/icons/icon-192.png`, sizes: "192x192", type: "image/png", purpose: "any" },
      { src: `${BASE}/icons/icon-512.png`, sizes: "512x512", type: "image/png", purpose: "any" },
      { src: `${BASE}/icons/maskable-512.png`, sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Start training", short_name: "Train", url: `${BASE}/training` },
      { name: "Voortgang", short_name: "Voortgang", url: `${BASE}/voortgang` },
    ],
  };
}
