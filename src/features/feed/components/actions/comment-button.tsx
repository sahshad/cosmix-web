"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { actionButtonClass } from "./styles";

interface CommentButtonProps {
  onClick?: () => void;
}

export function CommentButton({ onClick }: CommentButtonProps) {
  const t = useTranslations("feed");

  return (
    <Button
      variant="ghost"
      className={actionButtonClass}
      onClick={onClick}
      aria-label={t("actions.focusCommentInput")}
    >
      <MessageCircle className="h-4.5 w-4.5 shrink-0" />
      <span className="hidden sm:inline truncate">{t("actions.comment")}</span>
    </Button>
  );
}
