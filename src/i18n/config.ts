export const locales = ["en"] as const;

export type AppLocale = (typeof locales)[number];

export const defaultLocale: AppLocale = "en";

export const localeCookieName = "NEXT_LOCALE";

export const localeCookieMaxAge = 60 * 60 * 24 * 365;

export const RTL_LOCALES = ["ar", "fa", "he", "ur"] as const;

export function isAppLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function getLocaleDirection(locale: string): "ltr" | "rtl" {
  return (RTL_LOCALES as readonly string[]).includes(locale) ? "rtl" : "ltr";
}
