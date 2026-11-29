"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { IconButton } from "@/components/shared/icon-button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type PasswordInputProps = Omit<ComponentProps<typeof Input>, "type">;

/**
 * Password field with a built-in show/hide toggle. Reserves right padding
 * for the toggle so callers only pass their input styling.
 */
export function PasswordInput({ className, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        type={visible ? "text" : "password"}
        className={cn(className, "pr-10")}
        {...props}
      />
      <IconButton
        label={visible ? "Hide password" : "Show password"}
        icon={visible ? EyeOff : Eye}
        onClick={() => setVisible((current) => !current)}
        className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:bg-transparent hover:text-vivid-blue"
        iconClassName="size-4.5"
      />
    </div>
  );
}
