"use client";

import { RefObject } from "react";
import { useTranslations } from "next-intl";
import { Send } from "lucide-react";
import { UserAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn, getAvatarPalette, getInitials } from "@/lib/utils";
import { User } from "@/types";

interface CommentComposerProps {
  avatarUser: Partial<User>;
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  placeholder: string;
  isSubmitting?: boolean;
  compact?: boolean;
  autoFocus?: boolean;
  inputRef?: RefObject<HTMLTextAreaElement | null>;
}

export function CommentComposer({
  avatarUser,
  value,
  onChange,
  onSubmit,
  placeholder,
  isSubmitting,
  compact,
  autoFocus,
  inputRef,
}: CommentComposerProps) {
  const t = useTranslations("feed");
  const palette = getAvatarPalette(avatarUser.username);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="flex items-center gap-2.5">
      <UserAvatar
        src={avatarUser.avatarUrl}
        alt={avatarUser.displayName}
        fallback={getInitials(avatarUser.displayName)}
        className={cn("shrink-0", compact ? "h-6 w-6" : "h-8 w-8")}
        fallbackClassName={cn(palette.bg, palette.text, "font-semibold", compact && "text-[10px]")}
      />
      <div
        className={cn(
          "flex-1 min-w-0 flex items-center rounded-[8px] border border-border focus-within:border-foreground/35 transition-colors",
          compact ? "px-2.5 py-1.5" : "px-3 py-2", 
        )}
      >
        <Textarea
          ref={inputRef}
          autoFocus={autoFocus}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={1}
          disabled={isSubmitting}
          className={cn(
            "min-h-0 resize-none rounded-none border-0 bg-transparent dark:bg-transparent shadow-none p-0 leading-relaxed focus-visible:ring-0 placeholder:text-muted-foreground",
            "text-[13.5px] leading-5 placeholder:text-[12px] placeholder:leading-5",
            compact ? "text-[12.5px]" : "text-[13.5px]"
          )}
        />
      </div>
      <Button
        type="button"
        size="icon"
        variant="brand"
        loading={isSubmitting}
        onClick={onSubmit}
        disabled={!value.trim()}
        className={cn(
          "shrink-0 rounded-[6px] shadow-none disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100",
          compact ? "size-8" : "size-9"
        )}
        aria-label={t("comments.send")}
      >
        <Send className={compact ? "size-3" : "size-3.5"} />
      </Button>
    </div>
  );
}
