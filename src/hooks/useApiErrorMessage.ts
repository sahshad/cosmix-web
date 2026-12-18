"use client";

import { useTranslations } from "next-intl";
import { isAuthRefreshError } from "@/features/auth/lib/token-refresh";
import { extractApiError } from "@/lib/error";

export function useApiErrorMessage() {
  const t = useTranslations("auth.errors");

  return (error: unknown): string => {
    if (isAuthRefreshError(error)) {
      return t(
        error.kind === "invalid" ? "sessionExpired" : "refreshUnavailable"
      );
    }

    return extractApiError(error).message;
  };
}
