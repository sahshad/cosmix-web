"use client";

import { AlertTriangle, Home, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations("errors.error");

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background px-6 text-foreground selection:bg-vivid-blue/30">
      <div className="pointer-events-none absolute inset-0 z-0 opacity-40" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-vivid-blue/10 blur-[120px]" />
        <div className="absolute left-1/3 top-1/3 h-75 w-75 rounded-full bg-[#8b5cf6]/10 blur-[100px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-md space-y-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="mx-auto flex h-24 w-24 rotate-12 items-center justify-center rounded-4xl bg-linear-to-br from-vivid-blue to-vivid-blue-dark shadow-2xl shadow-vivid-blue/20 transition-transform duration-500 hover:rotate-0">
          <AlertTriangle className="h-12 w-12 text-white" aria-hidden="true" />
        </div>

        <div className="space-y-3">
          <p className="text-7xl font-black tracking-tighter text-vivid-blue">500</p>
          <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
          <p className="text-sm font-medium leading-relaxed text-muted-foreground">
            {t("description")}
          </p>
          {error.digest && (
            <p className="break-all font-mono text-[11px] text-muted-foreground/60">
              {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button
            type="button"
            onClick={reset}
            className="h-12 rounded-full bg-vivid-blue px-8 text-sm font-bold text-white shadow-lg shadow-vivid-blue/20 transition-all hover:scale-105 hover:bg-vivid-blue-hover active:scale-95"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t("retry")}
          </Button>
          <Button
            asChild
            variant="secondary"
            className="h-12 rounded-full px-6 text-sm font-bold transition-all hover:scale-105 active:scale-95"
          >
            <Link href="/">
              <Home className="h-4 w-4" aria-hidden="true" />
              {t("returnHome")}
            </Link>
          </Button>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 pointer-events-none">
        {t("footer")}
      </div>
    </main>
  );
}
