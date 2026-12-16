"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";

export default function PageHeader({
  title,
  subtitle,
  back,
  action,
}: {
  title: string;
  subtitle?: string;
  back?: boolean | string;
  action?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <header className="safe-top sticky top-0 z-20 bg-bg/85 px-4 pb-3 pt-4 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        {back && (
          <button
            onClick={() => (typeof back === "string" ? router.push(back) : window.history.length > 1 ? router.back() : router.push("/"))}
            className="-ml-1 rounded-full bg-surface-2 p-2 text-soft active:scale-95"
            aria-label="Terug"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="truncate font-display text-[28px] font-bold uppercase italic leading-none tracking-wide">{title}</h1>
          {subtitle && <p className="mt-1 truncate text-sm text-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  );
}
