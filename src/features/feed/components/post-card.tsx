"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { BadgeCheck, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog, OptionsMenu, UserAvatar } from "@/components/shared";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useEffect, useRef, useState } from "react";
import { cn, formatCount, formatRelativeTime, getAvatarPalette, getInitials } from "@/lib/utils";
import { PostResponse as PostData } from "../types";
export type { PostResponse } from "../types";
export type { PostData };
export type { User } from "@/types/user";
import { PostActions } from "./post-actions";
import { PostCommentSection } from "./comments/post-comment-section";
import { PostComposerDialog } from "./post-composer-dialog";
import { MediaCarousel } from "./media-carousel";
import { useDeletePost } from "../hooks/useFeed";

interface PostCardProps {
  post: PostData;
  onLike?: (postId: number | string, isLiked: boolean) => void;
}

export function PostCard({ post, onLike }: PostCardProps) {
  const t = useTranslations("feed");
  const locale = useLocale();
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const shouldFocusOnOpenRef = useRef(false);
  const [showComments, setShowComments] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { mutate: deletePost, isPending: isDeleting } = useDeletePost();

  useEffect(() => {
    if (showComments && shouldFocusOnOpenRef.current) {
      composerRef.current?.focus();
      shouldFocusOnOpenRef.current = false;
    }
  }, [showComments]);

  const handleCommentClick = () => {
    if (!showComments) {
      shouldFocusOnOpenRef.current = true;
      setShowComments(true);
    } else {
      composerRef.current?.focus();
    }
  };

  const authorPalette = getAvatarPalette(post.user?.username || post.user?.displayName);

  return (
    <Card
      data-post-id={post.id}
      className="scroll-mt-20 max-w-150 border border-border shadow-none rounded-md bg-card overflow-hidden gap-0 py-4 sm:py-5 transition-shadow"
    >
      {/* Header */}
      <div className="px-4 sm:px-6 flex items-start justify-between gap-3">
        <Link
          href={`/profile/${post.user.username}`}
          className="flex items-center gap-3 min-w-0 group/author"
        >
          <UserAvatar
            src={post.user?.avatarUrl}
            alt={post.user.displayName}
            fallback={getInitials(post.user?.displayName)}
            className="h-10 w-10 shrink-0"
            fallbackClassName={cn(authorPalette.bg, authorPalette.text, "font-semibold")}
          />
          <div className="flex flex-col justify-center min-w-0">
            <div className="flex items-center gap-1 leading-none">
              <span className="font-semibold text-[14px] text-foreground group-hover/author:underline truncate">
                {post.user?.displayName}
              </span>
              {post.user.isVerified && (
                <BadgeCheck className="h-3.5 w-3.5 text-vivid-blue fill-vivid-blue/10 shrink-0" />
              )}
            </div>
            <div className="flex items-center gap-1.5 mt-1 leading-none">
              <p className="text-muted-foreground text-[12.5px] truncate">
                @{post.user.username}
              </p>
              <span className="text-muted-foreground/50 text-[4px] self-center">●</span>
              <p className="text-muted-foreground text-[12.5px] shrink-0">
                {formatRelativeTime(post.createdAt, locale)}
              </p>
            </div>
          </div>
        </Link>
        <OptionsMenu
          triggerClassName="-mt-1"
          items={
            post.isOwner
              ? [
                  { icon: Pencil, label: t("post.actions.edit"), onClick: () => setIsEditOpen(true) },
                  {
                    icon: Trash2,
                    label: t("post.actions.delete"),
                    onClick: () => setIsDeleteConfirmOpen(true),
                    disabled: isDeleting,
                    destructive: true,
                  },
                ]
              : [
                  { label: t("post.actions.unfollow", { username: post.user.username }) },
                  { label: t("post.actions.mute", { username: post.user.username }) },
                  { label: t("post.actions.report"), destructive: true, separatorBefore: true },
                ]
          }
        />
      </div>

      {/* Content */}
      <div className="px-4 sm:px-6 mt-3">
        <p className="text-foreground leading-relaxed text-[14.5px] wrap-break-word">
          {post.content}
        </p>
      </div>

      {/* Media */}
      {post.media && post.media.length > 0 && <MediaCarousel items={post.media} />}

      {/* Stats summary */}
      <div className="mt-4 px-4 sm:px-6 flex items-center justify-between text-[13px] text-muted-foreground">
        <span>{t("post.stats.likes", { count: formatCount(post.likesCount, undefined, locale) })}</span>
        <span>
          {t("post.stats.comments", { count: formatCount(post.commentsCount, undefined, locale) })} · {t("post.stats.shares", { count: formatCount(post.sharesCount ?? 0, undefined, locale) })}
        </span>
      </div>

      <Separator className="mt-3 bg-border/70" />

      {/* Actions */}
      <div className="px-3 sm:px-4 pt-1 min-w-0">
        <PostActions
          isLiked={post.isLiked}
          onLike={() => onLike?.(post.id, post.isLiked)}
          onCommentClick={handleCommentClick}
        />
      </div>

      {/* Comments */}
      {showComments && (
        <PostCommentSection
          postId={post.id}
          composerRef={composerRef}
          onClose={() => setShowComments(false)}
        />
      )}

      <PostComposerDialog
        mode="edit"
        postId={post.id}
        initialContent={post.content}
        initialMedia={post.media}
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
      />

      <ConfirmDialog
        open={isDeleteConfirmOpen}
        onOpenChange={setIsDeleteConfirmOpen}
        title={t("post.delete.title")}
        description={t("post.delete.description")}
        confirmLabel={t("post.delete.confirm")}
        destructive
        isConfirming={isDeleting}
        onConfirm={() =>
          deletePost(post.id, {
            onSuccess: () => {
              setIsDeleteConfirmOpen(false);
              toast.success(t("toasts.postDeleted"));
            },
            onError: () => toast.error(t("toasts.postDeleteFailed")),
          })
        }
      />
    </Card>
  );
}
