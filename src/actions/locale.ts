"use server";

import { cookies } from "next/headers";
import {
  isAppLocale,
  localeCookieMaxAge,
  localeCookieName,
} from "@/i18n/config";

export async function setLocaleAction(locale: string): Promise<boolean> {
  if (!isAppLocale(locale)) return false;

  const cookieStore = await cookies();
  cookieStore.set(localeCookieName, locale, {
    path: "/",
    maxAge: localeCookieMaxAge,
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });

  return true;
}
