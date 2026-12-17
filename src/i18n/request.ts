import { cookies } from "next/headers";
import { getRequestConfig } from "next-intl/server";
import { defaultLocale, isAppLocale, localeCookieName } from "./config";
import { getMessagesForLocale } from "./messages";

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const requested = cookieStore.get(localeCookieName)?.value;
  const locale = isAppLocale(requested) ? requested : defaultLocale;

  return {
    locale,
    messages: getMessagesForLocale(locale),
  };
});
