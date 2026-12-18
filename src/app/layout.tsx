import type { Metadata, Viewport } from "next";
import { Inter, Barlow_Condensed } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import BottomNav from "@/components/BottomNav";
import RestTimerBar from "@/components/RestTimerBar";
import ServiceWorker from "@/components/ServiceWorker";
import ReminderScheduler from "@/components/ReminderScheduler";
import ActiveWorkoutBanner from "@/components/ActiveWorkoutBanner";
import { BASE } from "@/lib/basePath";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const display = Barlow_Condensed({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "GymTrack",
  description: "Trainingen, oefeningen en progressie voor fitness, thuis en sportperformance.",
  applicationName: "GymTrack",
  manifest: `${BASE}/manifest.webmanifest`,
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "GymTrack" },
  icons: {
    icon: [
      { url: `${BASE}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${BASE}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
    ],
    apple: `${BASE}/icons/apple-touch-icon.png`,
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#09090b",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${inter.variable} ${display.variable}`}>
      <body className="font-sans antialiased">
        <StoreProvider>
          <div className="mx-auto min-h-dvh max-w-md pb-36">{children}</div>
          <ActiveWorkoutBanner />
          <RestTimerBar />
          <BottomNav />
          <ServiceWorker />
          <ReminderScheduler />
        </StoreProvider>
      </body>
    </html>
  );
}
