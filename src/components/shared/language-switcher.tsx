"use client";

import { useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { Globe } from "lucide-react";
import { setLocaleAction } from "@/actions/locale";
import { userService } from "@/features/profile/api/user.service";
import type { MeResponse } from "@/features/auth/types";
import {
  getLocaleDirection,
  isAppLocale,
  locales,
} from "@/i18n/config";
import { useRouter } from "@/i18n/navigation";

export function LanguageSwitcher() {
  const t = useTranslations("common");
  const locale = useLocale();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isPending, startTransition] = useTransition();

  if (locales.length <= 1) return null;

  const displayNames = new Intl.DisplayNames([locale], { type: "language" });

  return (
    <label className="flex items-center gap-2 text-sm text-muted-foreground">
      <Globe className="h-4 w-4" />
      <span className="sr-only">{t("a11y.language")}</span>
      <select
        value={locale}
        disabled={isPending}
        onChange={(event) => {
          const nextLocale = event.target.value;
          if (!isAppLocale(nextLocale) || nextLocale === locale) return;

          startTransition(async () => {
            const updated = await setLocaleAction(nextLocale);
            if (!updated) return;

            document.documentElement.lang = nextLocale;
            document.documentElement.dir = getLocaleDirection(nextLocale);
            router.refresh();

            const me = queryClient.getQueryData<MeResponse>(["me"]);
            if (me?.user) {
              void userService
                .updatePreferredLocale(nextLocale)
                .then(() => {
                  const current = queryClient.getQueryData<MeResponse>(["me"]);
                  if (current?.user) {
                    queryClient.setQueryData<MeResponse>(["me"], {
                      user: { ...current.user, preferredLocale: nextLocale },
                    });
                  }
                })
                .catch(() => undefined);
            }
          });
        }}
        aria-label={t("a11y.language")}
        className="rounded-lg border border-border bg-transparent px-2 py-1 text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
      >
        {locales.map((option) => (
          <option key={option} value={option}>
            {displayNames.of(option) ?? option}
          </option>
        ))}
      </select>
    </label>
  );
}
