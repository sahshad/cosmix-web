"use client";

import { Check, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type Audience = "Public" | "Followers" | "Private";

const OPTIONS = [
  { value: "Public", labelKey: "audience.public", descriptionKey: "audience.publicDescription" },
  { value: "Followers", labelKey: "audience.followers", descriptionKey: "audience.followersDescription" },
  { value: "Private", labelKey: "audience.private", descriptionKey: "audience.privateDescription" },
] as const satisfies readonly {
  value: Audience;
  labelKey: string;
  descriptionKey: string;
}[];

interface AudienceMenuProps {
  value: Audience;
  onChange: (value: Audience) => void;
}

/**
 * Client-side only — there's no visibility field on the backend yet, so this
 * changes the displayed label but doesn't actually restrict who can see the post.
 */
export function AudienceMenu({ value, onChange }: AudienceMenuProps) {
  const t = useTranslations("feed");
  const selected = OPTIONS.find((opt) => opt.value === value) ?? OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          className="mt-0.5 h-auto gap-1 rounded-none bg-transparent p-0 text-[12.5px] font-normal text-muted-foreground hover:bg-transparent hover:text-foreground transition-colors"
        >
          {t("audience.prefix")} <u className="underline decoration-dotted decoration-border underline-offset-2">{t(selected.labelKey)}</u>
          <ChevronDown className="size-2.5" strokeWidth={3} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="rounded-[10px] shadow-lg border-border/60 z-50 p-1.5 min-w-56">
        {OPTIONS.map((opt) => (
          <DropdownMenuItem
            key={opt.value}
            onClick={() => onChange(opt.value)}
            className="rounded-lg cursor-pointer gap-2 items-start py-2 px-2.5 hover:bg-secondary"
          >
            <div className="flex-1">
              <p className="text-[13px] font-semibold text-foreground">{t(opt.labelKey)}</p>
              <p className="text-[11.5px] text-muted-foreground mt-0.5">{t(opt.descriptionKey)}</p>
            </div>
            {value === opt.value && <Check className="h-3.5 w-3.5 text-vivid-blue mt-0.5 shrink-0" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
