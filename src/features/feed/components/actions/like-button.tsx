"use client";

import { Heart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { actionButtonClass } from "./styles";

interface LikeButtonProps {
  isLiked: boolean;
  onLike: (isLiked: boolean) => void;
}

export function LikeButton({ isLiked, onLike }: LikeButtonProps) {
  const t = useTranslations("feed");

  return (
    <Button
      variant="ghost"
      className={cn(actionButtonClass, isLiked && "text-vivid-red hover:text-vivid-red")}
      onClick={() => onLike(isLiked)}
      aria-label={isLiked ? t("actions.unlike") : t("actions.like")}
    >
      <Heart className={cn("h-4.5 w-4.5 shrink-0", isLiked && "fill-current")} />
      <span className="hidden sm:inline truncate">{t("actions.likeLabel")}</span>
    </Button>
  );
}
