import auth from "@/messages/en/auth.json";
import common from "@/messages/en/common.json";
import errors from "@/messages/en/errors.json";
import explore from "@/messages/en/explore.json";
import feed from "@/messages/en/feed.json";
import messaging from "@/messages/en/messaging.json";
import metadata from "@/messages/en/metadata.json";
import nav from "@/messages/en/nav.json";
import notifications from "@/messages/en/notifications.json";
import profile from "@/messages/en/profile.json";
import validation from "@/messages/en/validation.json";
import widgets from "@/messages/en/widgets.json";

export const enMessages = {
  auth,
  common,
  errors,
  explore,
  feed,
  messaging,
  metadata,
  nav,
  notifications,
  profile,
  validation,
  widgets,
} as const;

export type AppMessages = typeof enMessages;
