"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QueryErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  variant?: "page" | "block" | "inline";
  className?: string;
}

export function QueryErrorState({
  title,
  description,
  onRetry,
  variant = "block",
  className,
}: QueryErrorStateProps) {
  const t = useTranslations("common");
  const resolvedTitle = title ?? t("errors.loadTitle");
  const resolvedDescription = description ?? t("errors.loadDescription");

  if (variant === "page") {
    return (
      <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-background px-6 text-foreground selection:bg-vivid-blue/30">
        <div className="pointer-events-none absolute inset-0 z-0 opacity-40" aria-hidden="true">
          <div className="absolute left-1/2 top-1/2 h-125 w-125 -translate-x-1/2 -translate-y-1/2 rounded-full bg-vivid-blue/10 blur-[120px]" />
          <div className="absolute left-1/3 top-1/3 h-75 w-75 rounded-full bg-[#8b5cf6]/10 blur-[100px]" />
        </div>

        <div
          role="alert"
          className="relative z-10 mx-auto max-w-md space-y-8 text-center animate-in fade-in slide-in-from-bottom-8 duration-700"
        >
          <div className="mx-auto flex h-24 w-24 rotate-12 items-center justify-center rounded-4xl bg-linear-to-br from-vivid-blue to-vivid-blue-dark shadow-2xl shadow-vivid-blue/20 transition-transform duration-500 hover:rotate-0">
            <AlertTriangle className="h-12 w-12 text-white" aria-hidden="true" />
          </div>

          <div className="space-y-3">
            <p className="text-7xl font-black tracking-tighter text-vivid-blue">500</p>
            <h1 className="text-2xl font-bold tracking-tight">{resolvedTitle}</h1>
            <p className="text-sm font-medium leading-relaxed text-muted-foreground">
              {resolvedDescription}
            </p>
          </div>

          {onRetry && (
            <div className="pt-2">
              <Button
                type="button"
                onClick={onRetry}
                className="h-12 rounded-full bg-vivid-blue px-8 text-sm font-bold text-white shadow-lg shadow-vivid-blue/20 transition-all hover:scale-105 hover:bg-vivid-blue-hover active:scale-95"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t("actions.retry")}
              </Button>
            </div>
          )}
        </div>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-black uppercase tracking-widest text-muted-foreground/30 pointer-events-none">
          {t("errors.footer")}
        </div>
      </main>
    );
  }

  if (variant === "inline") {
    return (
      <div
        role="alert"
        className={cn(
          "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card/70 px-4 py-3 text-[13px] text-muted-foreground shadow-sm",
          className
        )}
      >
        <span className="flex items-center gap-2 font-medium text-foreground">
          <AlertTriangle className="h-4 w-4 shrink-0 text-vivid-blue" aria-hidden="true" />
          {resolvedTitle}
        </span>
        {onRetry && (
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={onRetry}
            className="h-8 rounded-full px-3 text-xs font-bold"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            {t("actions.retry")}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div
      role="alert"
      className={cn(
        "relative flex flex-col items-center justify-center overflow-hidden rounded-[2.5rem] border border-border/60 bg-card px-6 py-12 text-center shadow-[0_12px_45px_rgb(0,0,0,0.04)] sm:py-16",
        className
      )}
    >
      <div className="pointer-events-none absolute inset-0 opacity-50" aria-hidden="true">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-vivid-blue/10 blur-[90px]" />
        <div className="absolute left-1/3 top-1/3 h-48 w-48 rounded-full bg-[#8b5cf6]/10 blur-[80px]" />
      </div>

      <div className="relative z-10 mx-auto flex max-w-md flex-col items-center gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="flex h-20 w-20 rotate-6 items-center justify-center rounded-3xl bg-linear-to-br from-vivid-blue to-vivid-blue-dark shadow-2xl shadow-vivid-blue/20 transition-transform duration-500 hover:rotate-0">
          <AlertTriangle className="h-9 w-9 text-white" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {resolvedTitle}
          </h2>
          <p className="text-sm font-medium leading-relaxed text-muted-foreground">
            {resolvedDescription}
          </p>
        </div>

        {onRetry && (
          <Button
            type="button"
            onClick={onRetry}
            className="h-11 rounded-full bg-vivid-blue px-8 text-sm font-bold text-white shadow-lg shadow-vivid-blue/20 transition-all hover:scale-105 hover:bg-vivid-blue-hover active:scale-95"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            {t("actions.retry")}
          </Button>
        )}
      </div>
    </div>
  );
}
