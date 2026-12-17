import { ImageIcon, Video, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface AttachmentPreviewItem {
  url: string;
  isVideo?: boolean;
}

interface AttachmentPreviewProps {
  items: AttachmentPreviewItem[];
  onRemove: (index: number) => void;
  className?: string;
}

export function AttachmentPreview({ items, onRemove, className }: AttachmentPreviewProps) {
  const t = useTranslations("feed");

  if (items.length === 0) return null;

  return (
    <div className={cn("mt-3 flex flex-wrap gap-2", className)}>
      {items.map((item, index) => (
        <div
          key={item.url + index}
          className="relative w-24 aspect-square rounded-lg overflow-hidden border border-border shrink-0"
        >
          {/* Local blob: preview before upload — next/image can't optimize
              blob URLs, and this is a fixed small thumbnail regardless of the
              source's aspect ratio, so intrinsic sizing doesn't apply anyway. */}
          {item.isVideo ? (
            <video src={item.url} className="absolute inset-0 w-full h-full object-cover" muted playsInline />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={item.url} alt={t("media.attached")} className="absolute inset-0 w-full h-full object-cover" />
          )}
          <div className="absolute top-1 left-1 h-4.5 w-4.5 rounded-full bg-black/50 text-white grid place-items-center">
            {item.isVideo ? (
              <Video className="h-2.25 w-2.25" />
            ) : (
              <ImageIcon className="h-2.25 w-2.25" />
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            onClick={() => onRemove(index)}
            aria-label={t("media.removeAttachment")}
            title={t("media.removeAttachment")}
            className="absolute top-1 right-1 size-5.5 rounded-full bg-black/50 text-white hover:bg-black/70 hover:text-white transition-colors"
          >
            <X className="size-2.75" strokeWidth={2.6} />
          </Button>
        </div>
      ))}
    </div>
  );
}
