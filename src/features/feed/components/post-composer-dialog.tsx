"use client";

import React, { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { ImageIcon, Code2, Smile } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UserAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { deleteFromCloudinary } from "@/actions/upload";
import { MediaItem } from "../types";
import { useCurrentUser } from "@/features/auth/hooks/useAuth";
import { dicebearUrl, getInitials } from "@/lib/utils";
import { useCreatePost, useUpdatePost } from "../hooks/useFeed";
import { useAutoGrowTextarea } from "../hooks/useAutoGrowTextarea";
import { AttachmentPreview } from "./attachment-preview";
import { ComposerCharCount } from "./composer-char-count";
import { AudienceMenu, type Audience } from "./composer/audience-menu";
import { ComposerActionButton } from "./composer/composer-action-button";
import { isVideoFile, MAX_MEDIA_ITEMS, pickMediaFiles, uploadMediaFiles } from "../lib/media";

const CONTENT_LIMIT = 500;

interface PostComposerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "create" | "edit";
  postId?: number | string;
  initialContent?: string;
  initialMedia?: MediaItem[];
  /** Not-yet-uploaded files (e.g. from a draft this dialog is expanded from). Takes precedence over initialMedia. */
  initialFiles?: File[];
  initialAudience?: Audience;
  /** Called only on a successful create (not on cancel/edit) — e.g. to clear a draft this dialog was expanded from. */
  onCreated?: () => void;
}

interface MediaState {
  url: string;
  file?: File;
  publicId?: string;
  type?: string;
  duration?: number;
  isVideo: boolean;
}

function revokeMediaUrls(items: MediaState[]) {
  items.forEach((item) => {
    if (item.file) URL.revokeObjectURL(item.url);
  });
}

export function PostComposerDialog({
  open,
  onOpenChange,
  mode,
  postId,
  initialContent = "",
  initialMedia = [],
  initialFiles = [],
  initialAudience = "Public",
  onCreated,
}: PostComposerDialogProps) {
  const t = useTranslations("feed");
  const isEdit = mode === "edit";

  const [content, setContent] = useState(initialContent);
  const [media, setMedia] = useState<MediaState[]>([]);
  const [audience, setAudience] = useState<Audience>(initialAudience);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { data: user } = useCurrentUser();
  const { mutateAsync: updatePost } = useUpdatePost();
  const { mutateAsync: createPost } = useCreatePost();
  const mediaRef = useRef(media);
  mediaRef.current = media;

  const avatarUrl = user?.avatarUrl ?? dicebearUrl("cosmix");
  const displayName = user?.displayName || t("labels.you");

  useAutoGrowTextarea(textareaRef, content);

  useEffect(() => {
    if (!open) {
      revokeMediaUrls(mediaRef.current);
      mediaRef.current = [];
      setMedia([]);
      return;
    }

    revokeMediaUrls(mediaRef.current);
    setContent(initialContent);
    setAudience(initialAudience);
    const nextMedia =
      initialFiles.length > 0
        ? initialFiles.map((file) => ({ file, url: URL.createObjectURL(file), isVideo: isVideoFile(file) }))
        : initialMedia.map((item) => ({
            url: item.url,
            publicId: item.publicId,
            type: item.type,
            duration: item.duration,
            isVideo: item.type === "video",
          }));
    mediaRef.current = nextMedia;
    setMedia(nextMedia);
    if (fileInputRef.current) fileInputRef.current.value = "";
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    return () => {
      revokeMediaUrls(mediaRef.current);
    };
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (files.length === 0) return;
    const { valid, errors } = pickMediaFiles(files, media.length, t);
    errors.forEach((message) => toast.error(message));
    if (valid.length === 0) return;
    setMedia((prev) => [
      ...prev,
      ...valid.map((file) => ({ file, url: URL.createObjectURL(file), isVideo: isVideoFile(file) })),
    ]);
  };

  const handleRemoveMedia = (index: number) => {
    setMedia((prev) => {
      const removed = prev[index];
      if (removed?.file) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleOpenChange = (next: boolean) => {
    if (!isSubmitting) onOpenChange(next);
  };

  const resolveMediaItems = async (): Promise<{
    items: MediaItem[];
    uploaded: MediaItem[];
  } | null> => {
    if (media.length === 0) return { items: [], uploaded: [] };

    const filesToUpload = media.filter((m) => m.file).map((m) => m.file!);
    let uploaded: MediaItem[] = [];
    if (filesToUpload.length > 0) {
      const uploadRes = await uploadMediaFiles(filesToUpload, t);
      if (!uploadRes.success) {
        toast.error(uploadRes.error);
        return null;
      }
      uploaded = uploadRes.items;
    }

    let uploadedIndex = 0;
    const items = media.map((m) =>
      m.file
        ? uploaded[uploadedIndex++]
        : { publicId: m.publicId!, url: m.url, type: m.type!, duration: m.duration }
    );
    return { items, uploaded };
  };

  const handleSubmit = async () => {
    if (!content.trim() && media.length === 0) return;
    if (isEdit && !postId) return;

    setIsSubmitting(true);
    let uploadedItems: MediaItem[] = [];
    try {
      const resolved = await resolveMediaItems();
      if (resolved === null) return;
      const { items: mediaItems, uploaded } = resolved;
      uploadedItems = uploaded;

      if (isEdit) {
        await updatePost({ id: postId!, content: content.trim(), media: mediaItems });
        onOpenChange(false);
        toast.success(t("toasts.postUpdated"));
        return;
      }

      await createPost({ content: content.trim(), media: mediaItems });
      onOpenChange(false);
      onCreated?.();
      toast.success(t("toasts.postCreated"));
    } catch (error) {
      if (uploadedItems.length > 0) {
        await Promise.allSettled(
          uploadedItems.map((item) => deleteFromCloudinary(item.publicId))
        );
      }
      console.error(error);
      toast.error(isEdit ? t("toasts.postUpdateFailed") : t("toasts.postCreateFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const canSubmit = content.trim().length > 0 || media.length > 0;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-xl p-0 gap-0 overflow-hidden rounded-xl">
        <DialogHeader className="px-6 pt-5 pb-3 border-b border-border/70">
          <DialogTitle className="text-[16px]">
            {isEdit ? t("post.editTitle") : t("post.createTitle")}
          </DialogTitle>
        </DialogHeader>

        <div className="px-6 pt-4 flex items-center gap-3">
          <UserAvatar
            src={avatarUrl}
            alt={displayName}
            fallback={getInitials(user?.displayName) || t("labels.me")}
            size="md"
            className="shrink-0"
          />
          <div className="min-w-0">
            <p className="text-[14px] font-semibold text-foreground truncate">{displayName}</p>
            <AudienceMenu value={audience} onChange={setAudience} />
          </div>
        </div>

        <div className="px-6 pt-3 pb-1">
          <Textarea
            ref={textareaRef}
            autoFocus
            placeholder={t("composer.placeholder")}
            maxLength={CONTENT_LIMIT}
            className="
            w-full
            min-w-0
            max-w-full
            min-h-32
            resize-none
            overflow-hidden
            border-0
            bg-transparent
            dark:bg-transparent
            p-0
            text-[16px]
            leading-relaxed
            font-medium
            whitespace-pre-wrap
            wrap-break-word
            overflow-wrap-anywhere
            break-all
            focus-visible:ring-0 "
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />

          {media.length > 0 && (
            <AttachmentPreview
              items={media.map((m) => ({ url: m.url, isVideo: m.isVideo }))}
              onRemove={handleRemoveMedia}
            />
          )}
        </div>

        <div className="flex items-center justify-between px-4 py-3 mt-1 border-t border-border/70">
          <div className="flex items-center gap-0.5">
            <input
              type="file"
              accept="image/*,video/*"
              multiple
              className="hidden"
              ref={fileInputRef}
              onChange={handleFileSelect}
            />
            <ComposerActionButton
              label={t("composer.addPhotoVideo")}
              icon={ImageIcon}
              tone="brand"
              size="icon"
              iconClassName="size-4.5"
              title={
                media.length >= MAX_MEDIA_ITEMS
                  ? t("composer.maxFilesPerPost", { count: MAX_MEDIA_ITEMS })
                  : t("composer.addPhotoVideo")
              }
              disabled={media.length >= MAX_MEDIA_ITEMS}
              onClick={() => fileInputRef.current?.click()}
            />
            <ComposerActionButton
              label={t("composer.addCodeBlock")}
              icon={Code2}
              tone="brand"
              size="icon"
              iconClassName="size-4.5"
            />
            <ComposerActionButton
              label={t("composer.addEmoji")}
              icon={Smile}
              tone="brand"
              size="icon"
              iconClassName="size-4.5"
            />
          </div>
          <div className="flex items-center gap-3">
            <ComposerCharCount length={content.length} limit={CONTENT_LIMIT} />
            <Button
              type="button"
              variant="brand"
              onClick={handleSubmit}
              disabled={!canSubmit}
              loading={isSubmitting}
              loadingText={isEdit ? t("actions.saving") : t("actions.posting")}
              className="rounded-full px-6 h-9 font-bold text-[13.5px]"
            >
              {isEdit ? t("actions.save") : t("actions.post")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
