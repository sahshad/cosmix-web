"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Heart, Pencil, Reply, Trash2 } from "lucide-react";
import { ConfirmDialog, InlineEditField, OptionsMenu, QueryErrorState, UserAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { CommentResponse } from "../../types";
import { cn, formatCount, formatRelativeTime, getAvatarPalette, getInitials } from "@/lib/utils";
import {
  getCommentItems,
  useCreateComment,
  useDeleteComment,
  useReplies,
  useToggleCommentLike,
  useUpdateComment,
} from "../../hooks/useComments";
import { flattenInfinitePages } from "@/lib/infinite-query";
import { useInlineEdit } from "@/hooks/useInlineEdit";
import { User } from "@/types";
import { CommentComposer } from "./comment-composer";
import { CommentListSkeleton } from "./comment-skeleton";

interface CommentNodeProps {
  comment: CommentResponse;
  depth: number;
  postId: number | string;
  composerUser: Partial<User>;
}

export function CommentNode({ comment, depth, postId, composerUser }: CommentNodeProps) {
  const t = useTranslations("feed");
  const locale = useLocale();
  const [repliesOpen, setRepliesOpen] = useState(false);
  const [replyBoxOpen, setReplyBoxOpen] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const palette = getAvatarPalette(comment.user?.username || comment.user?.displayName);

  const { mutate: toggleLike } = useToggleCommentLike();
  const { mutate: submitReply, isPending: isSubmittingReply } = useCreateComment(postId);
  const {
    data: repliesData,
    isLoading: isLoadingReplies,
    isError: isRepliesError,
    refetch: refetchReplies,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useReplies(comment.id, repliesOpen);
  const replies = flattenInfinitePages(repliesData, getCommentItems);
  const { mutate: updateComment, isPending: isUpdating } = useUpdateComment();
  const { mutate: deleteComment, isPending: isDeleting } = useDeleteComment();
  const {
    isEditing,
    content: editContent,
    setContent: setEditContent,
    startEdit,
    cancelEdit: handleCancelEdit,
    saveEdit: handleSaveEdit,
  } = useInlineEdit(comment.id, comment.content, updateComment, {
    onError: () => toast.error(t("toasts.commentUpdateFailed")),
  });

  const avatarSize =
    depth === 0 ? "h-9 w-9" : depth === 1 ? "h-7.5 w-7.5" : "h-6.5 w-6.5";
  const bubblePad = depth >= 2 ? "px-3 py-1.5" : "px-3.5 py-2";
  const nameSize = depth >= 2 ? "text-[12px]" : "text-[13px]";
  const handleSize = depth >= 2 ? "text-[11px]" : "text-[12px]";
  const textSize = depth >= 2 ? "text-[12.5px]" : "text-[13.5px]";

  const handleReplySubmit = () => {
    if (!replyText.trim()) return;
    submitReply(
      { content: replyText.trim(), parentCommentId: comment.id },
      {
        onSuccess: () => {
          setReplyText("");
          setReplyBoxOpen(false);
          setRepliesOpen(true);
        },
        onError: () => toast.error(t("toasts.replyAddFailed")),
      }
    );
  };

  return (
    <div className={depth > 0 ? "mt-3 ml-4 pl-3.5 border-l border-border" : ""}>
      <div className="flex items-start">
        <UserAvatar
          src={comment.user?.avatarUrl}
          alt={comment.user?.displayName}
          fallback={getInitials(comment.user?.displayName)}
          className={cn(avatarSize, "shrink-0 mt-0.5")}
          fallbackClassName={cn(palette.bg, palette.text, "font-semibold")}
        />
        <div className="flex-1 min-w-0">
          <div className={cn("", bubblePad)}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <span className={cn("font-semibold text-foreground truncate", nameSize)}>
                  {comment.user?.displayName}
                </span>
                <span className={cn("text-muted-foreground shrink-0", handleSize)}>
                  @{comment.user?.username}
                </span>
                <span className="text-muted-foreground/50 text-[4px] self-center">●</span>
                <span className="text-muted-foreground text-[11px]">
                  {formatRelativeTime(comment.createdAt, locale)}
                </span>
                {comment.updatedAt && (
                  <>
                    <span className="text-muted-foreground/50 text-[4px] self-center">●</span>
                    <span className="text-muted-foreground text-[11px] shrink-0">{t("comments.edited")}</span>
                  </>
                )}
              </div>
              {comment.isOwner && !isEditing && (
                <OptionsMenu
                  size="sm"
                  ariaLabel={t("comments.options")}
                  triggerClassName="-mt-0.5 -mr-1"
                  items={[
                    { icon: Pencil, label: t("comments.edit"), onClick: startEdit },
                    {
                      icon: Trash2,
                      label: t("comments.delete"),
                      onClick: () => setIsDeleteConfirmOpen(true),
                      disabled: isDeleting,
                      destructive: true,
                    },
                  ]}
                />
              )}
            </div>
            {isEditing ? (
              <InlineEditField
                value={editContent}
                onChange={setEditContent}
                onSave={handleSaveEdit}
                onCancel={handleCancelEdit}
                isSaving={isUpdating}
                rows={2}
                variant="link"
                className="mt-1.5"
                textareaClassName={cn("rounded-none border-0 bg-transparent p-2 rounded-sm", textSize)}
              />
            ) : (
              <p className={cn("text-foreground leading-relaxed wrap-break-word mt-0.5", textSize)}>
                {comment.content}
              </p>
            )}
          </div>

          <div className="flex items-center gap-3 mt-1 ml-1">
            {/* <span className="text-muted-foreground text-[11px]">
              {formatRelativeTime(comment.createdAt)}
            </span> */}
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onClick={() =>
                toggleLike(
                  { id: comment.id, isLiked: comment.isLiked },
                  { onError: () => toast.error(t("toasts.commentLikeFailed")) }
                )
              }
              aria-label={comment.isLiked ? t("comments.unlike") : t("comments.like")}
              aria-pressed={comment.isLiked}
              className={cn(
                "h-auto gap-1 px-0 text-[11.5px] font-medium hover:bg-transparent transition-colors",
                comment.isLiked ? "text-vivid-red hover:text-vivid-red" : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Heart className={cn("size-3", comment.isLiked && "fill-current")} />
              {formatCount(comment.likesCount, undefined, locale)}
            </Button>
            {depth < 2 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setReplyBoxOpen((v) => !v)}
                aria-label={replyBoxOpen ? t("comments.cancelReply") : t("comments.reply")}
                aria-expanded={replyBoxOpen}
                className="h-auto w-auto p-0 text-muted-foreground hover:bg-transparent hover:text-foreground transition-colors"
              >
                <Reply className="size-4" />
              </Button>
            )}
            {comment.repliesCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="xs"
                onClick={() => setRepliesOpen((v) => !v)}
                aria-expanded={repliesOpen}
                className="h-auto px-0 text-[11.5px] font-medium text-muted-foreground hover:bg-transparent hover:text-foreground transition-colors"
              >
                {t(repliesOpen ? "comments.hideReplies" : "comments.viewReplies", {
                  count: comment.repliesCount,
                })}
              </Button>
            )}
          </div>

          {replyBoxOpen && (
            <div className="mt-5">
              <CommentComposer
                avatarUser={composerUser}
                value={replyText}
                onChange={setReplyText}
                onSubmit={handleReplySubmit}
                placeholder={t("comments.replyPlaceholder", {
                  name: comment.user?.displayName?.split(" ")[0] ?? t("comments.replyTargetFallback"),
                })}
                isSubmitting={isSubmittingReply}
                compact
                autoFocus
              />
            </div>
          )}

          {repliesOpen && (
            <div className="mt-3">
              {isLoadingReplies ? (
                <CommentListSkeleton count={1} />
              ) : isRepliesError ? (
                <QueryErrorState
                  variant="inline"
                  onRetry={() => { void refetchReplies(); }}
                  className="py-2"
                />
              ) : (
                <>
                  {replies.map((reply) => (
                    <CommentNode
                      key={reply.id}
                      comment={reply}
                      depth={depth + 1}
                      postId={postId}
                      composerUser={composerUser}
                    />
                  ))}
                  {hasNextPage && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      onClick={() => { void fetchNextPage(); }}
                      disabled={isFetchingNextPage}
                      className="mt-2 h-auto px-0 text-[12px] font-medium"
                    >
                      {isFetchingNextPage
                        ? t("comments.loading")
                        : t("comments.viewMoreReplies")}
                    </Button>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={isDeleteConfirmOpen}
        onOpenChange={setIsDeleteConfirmOpen}
        title={t("comments.deleteTitle")}
        description={t("comments.deleteDescription")}
        confirmLabel={t("comments.deleteConfirm")}
        destructive
        isConfirming={isDeleting}
        onConfirm={() =>
          deleteComment(comment.id, {
            onSuccess: () => {
              setIsDeleteConfirmOpen(false);
              toast.success(t("toasts.commentDeleted"));
            },
            onError: () => toast.error(t("toasts.commentDeleteFailed")),
          })
        }
      />
    </div>
  );
}
