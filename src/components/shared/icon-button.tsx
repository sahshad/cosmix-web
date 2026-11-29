import type { ComponentProps } from "react";
import type { LucideIcon } from "lucide-react";
import { Spinner } from "@/components/shared/spinner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface IconButtonProps
  extends Omit<ComponentProps<typeof Button>, "children" | "aria-label" | "asChild"> {
  label: string;
  icon: LucideIcon;
  iconClassName?: string;
}

/**
 * Icon-only button with a required accessible label. Defaults to a
 * round ghost button so icon actions share sizing, focus, and hover styles.
 */
export function IconButton({
  label,
  icon: Icon,
  iconClassName,
  className,
  variant = "ghost",
  size = "icon-sm",
  type = "button",
  loading = false,
  disabled,
  ...props
}: IconButtonProps) {
  return (
    <Button
      type={type}
      variant={variant}
      size={size}
      aria-label={label}
      title={label}
      className={cn("shrink-0 rounded-full", className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner size="sm" /> : <Icon className={iconClassName} />}
    </Button>
  );
}
