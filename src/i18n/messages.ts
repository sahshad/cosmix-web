import { enMessages, type AppMessages } from "@/messages/en";
import type { AppLocale } from "./config";

const messagesByLocale: Record<AppLocale, AppMessages> = {
  en: enMessages,
};

export function getMessagesForLocale(locale: AppLocale): AppMessages {
  return messagesByLocale[locale];
}
