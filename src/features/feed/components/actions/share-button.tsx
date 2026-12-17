"use client";

import { Share2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { actionButtonClass } from "./styles";

interface ShareButtonProps {
  onClick?: () => void;
}

export function ShareButton({ onClick }: ShareButtonProps) {
  const t = useTranslations("feed");

  return (
    <Button
      variant="ghost"
      className={actionButtonClass}
      onClick={onClick}
      aria-label={t("actions.share")}
    >
      <Share2 className="h-4.5 w-4.5 shrink-0" />
      <span className="hidden sm:inline truncate">{t("actions.shareLabel")}</span>
    </Button>
  );
}
