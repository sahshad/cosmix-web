import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { IconButton } from "@/components/shared";
import { cn } from "@/lib/utils";

interface ComposerActionButtonProps
  extends Omit<ComponentProps<typeof IconButton>, "icon" | "label"> {
  label: string;
  icon: LucideIcon;
  tone?: "muted" | "brand";
}

export function ComposerActionButton({
  label,
  icon,
  tone = "muted",
  className,
  iconClassName,
  ...props
}: ComposerActionButtonProps) {
  return (
    <IconButton
      label={label}
      icon={icon}
      iconClassName={cn("size-4.25", iconClassName)}
      className={cn(
        tone === "brand"
          ? "text-vivid-blue hover:bg-vivid-blue/10 hover:text-vivid-blue"
          : "text-muted-foreground hover:bg-secondary hover:text-foreground",
        className
      )}
      {...props}
    />
  );
}
