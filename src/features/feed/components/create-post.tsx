"use client";

import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ImageIcon, Code2, Smile, Maximize2 } from "lucide-react";
import { UserAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useCurrentUser } from "@/features/auth/hooks/useAuth";
import { cn, getAvatarPalette, getInitials } from "@/lib/utils";
import { PostComposerDialog } from "./post-composer-dialog";
import { AttachmentPreview } from "./attachment-preview";
import { ComposerCharCount } from "./composer-char-count";
import { AudienceMenu, type Audience } from "./composer/audience-menu";
import { ComposerActionButton } from "./composer/composer-action-button";
import { useCreatePostDraft } from "../hooks/useCreatePostDraft";
import { useAutoGrowTextarea } from "../hooks/useAutoGrowTextarea";
import { MAX_MEDIA_ITEMS } from "../lib/media";

const CONTENT_LIMIT = 500;

export function CreatePost() {
  const t = useTranslations("feed");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [audience, setAudience] = useState<Audience>("Public");
  const { data: user } = useCurrentUser();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const draft = useCreatePostDraft({
    onMediaError: (message) => toast.error(message),
    onError: () => toast.error(t("toasts.postCreateFailed")),
    onCreated: () => toast.success(t("toasts.postCreated")),
  });

  useAutoGrowTextarea(textareaRef, draft.content);

  const avatarUrl = user?.avatarUrl;
  const displayName = user?.displayName;
  const authorPalette = getAvatarPalette(user?.username || user?.displayName);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    draft.handleFilesSelect(files);
  };

  return (
    <>
      <Card className="max-w-150 border border-border p-5 shadow-[0_12px_40px_rgb(0,0,0,0.06)] rounded-md bg-card">
        <div className="flex items-start gap-3">
          <UserAvatar
            src={avatarUrl}
            alt={displayName}
            fallback={getInitials(user?.displayName)}
            size="md"
            className="shrink-0"
            fallbackClassName={cn(authorPalette.bg, authorPalette.text, "font-semibold")}
          />
          <div className="flex-1 min-w-0 pt-0.5">
            <p className="text-[14px] font-semibold text-foreground truncate">{displayName}</p>
            <AudienceMenu value={audience} onChange={setAudience} />
          </div>
        </div>

        <Textarea
          ref={textareaRef}
          placeholder={t("composer.placeholder")}
          value={draft.content}
          onChange={(e) => draft.setContent(e.target.value)}
          maxLength={CONTENT_LIMIT}
          rows={1}
          className="mt-3 w-full min-w-0 resize-none overflow-hidden border-0 bg-transparent dark:bg-transparent p-2 text-[14.5px] leading-relaxed shadow-none focus-visible:ring-0"
        />

        {draft.media.length > 0 && (
          <AttachmentPreview
            items={draft.media.map((m) => ({ url: m.url, isVideo: m.isVideo }))}
            onRemove={draft.handleRemoveMedia}
          />
        )}

        <Separator className=" bg-border/70" />

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-0.5">
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileChange}
            />
            <ComposerActionButton
              label={t("composer.addImage")}
              icon={ImageIcon}
              title={
                draft.media.length >= MAX_MEDIA_ITEMS
                  ? t("composer.maxFilesPerPost", { count: MAX_MEDIA_ITEMS })
                  : t("composer.addImage")
              }
              disabled={draft.media.length >= MAX_MEDIA_ITEMS}
              onClick={() => fileInputRef.current?.click()}
            />
            <ComposerActionButton label={t("composer.addCodeBlock")} icon={Code2} />
            <ComposerActionButton label={t("composer.addEmoji")} icon={Smile} />
            <ComposerActionButton
              label={t("composer.openFullComposer")}
              icon={Maximize2}
              iconClassName="size-4"
              onClick={() => setDialogOpen(true)}
            />
          </div>

          <div className="flex items-center gap-3">
            <ComposerCharCount length={draft.content.length} limit={CONTENT_LIMIT} />
            <Button
              type="button"
              variant="brand"
              onClick={draft.handleSubmit}
              disabled={!draft.canSubmit}
              loading={draft.isSubmitting}
              loadingText={t("actions.posting")}
              className="rounded-full px-6 h-9 font-bold text-[13px] hover:scale-105 active:scale-95 disabled:hover:scale-100"
            >
              {t("actions.post")}
            </Button>
          </div>
        </div>
      </Card>

      <PostComposerDialog
        mode="create"
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        initialContent={draft.content}
        initialFiles={draft.media.map((m) => m.file)}
        initialAudience={audience}
        onCreated={draft.reset}
      />
    </>
  );
}
