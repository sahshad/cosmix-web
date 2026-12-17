"use client";

import { useTranslations } from "next-intl";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InlineEditFieldProps {
  value: string;
  onChange: (value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  isSaving?: boolean;
  rows?: number;
  autoFocus?: boolean;
  className?: string;
  textareaClassName?: string;
  variant?: "button" | "link";
}

/**
 * Shared edit-in-place field: a Textarea plus a Cancel/Save action row.
 * `variant="button"` renders full buttons (post edit); `variant="link"`
 * renders bare text actions (comment edit).
 */
export function InlineEditField({
  value,
  onChange,
  onSave,
  onCancel,
  isSaving = false,
  rows = 3,
  autoFocus = true,
  className,
  textareaClassName,
  variant = "button",
}: InlineEditFieldProps) {
  const t = useTranslations("common");

  return (
    <div className={className}>
      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        autoFocus={autoFocus}
        disabled={isSaving}
        className={cn("w-full resize-none leading-relaxed focus-visible:ring-0", textareaClassName)}
      />
      {variant === "button" ? (
        <div className="flex items-center justify-end gap-2 mt-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            disabled={isSaving}
          >
            {t("actions.cancel")}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="brand"
            onClick={onSave}
            disabled={isSaving || !value.trim()}
            loading={isSaving}
            loadingText={t("actions.saving")}
            className="shadow-none"
          >
            {t("actions.save")}
          </Button>
        </div>
      ) : (
        <div className="flex items-center justify-end gap-3 mt-2">
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onCancel}
            disabled={isSaving}
            className="h-auto px-0 text-[11.5px] font-semibold text-muted-foreground hover:bg-transparent hover:text-foreground"
          >
            {t("actions.cancel")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={onSave}
            disabled={isSaving || !value.trim()}
            loading={isSaving}
            loadingText={t("actions.save")}
            className="h-auto px-0 text-[11.5px] font-semibold hover:bg-transparent hover:text-vivid-blue"
          >
            {t("actions.save")}
          </Button>
        </div>
      )}
    </div>
  );
}
