"use client";

import { RefObject, useState } from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { EmptyState, IconButton, QueryErrorState } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/hooks/useAuth";
import { useComments, useCreateComment, getCommentItems } from "../../hooks/useComments";
import { flattenInfinitePages } from "@/lib/infinite-query";
import { User } from "@/types";
import { CommentComposer } from "./comment-composer";
import { CommentNode } from "./comment-node";
import { CommentListSkeleton } from "./comment-skeleton";

interface PostCommentSectionProps {
  postId: number | string;
  composerRef?: RefObject<HTMLTextAreaElement | null>;
  onClose?: () => void;
}

export function PostCommentSection({ postId, composerRef, onClose }: PostCommentSectionProps) {
  const t = useTranslations("feed");
  const [commentContent, setCommentContent] = useState("");
  const { data: currentUser } = useCurrentUser();

  const composerUser: Partial<User> = {
    displayName: currentUser?.displayName ?? t("labels.you"),
    username: currentUser?.username ?? t("labels.youLower"),
    avatarUrl: currentUser?.avatarUrl,
  };

  const {
    data,
    isLoading: isLoadingComments,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useComments(postId);

  const comments = flattenInfinitePages(data, getCommentItems);

  const { mutate: submitComment, isPending: isSubmittingComment } = useCreateComment(postId);

  const handleCommentSubmit = () => {
    if (!commentContent.trim()) return;
    submitComment(
      { content: commentContent.trim() },
      {
        onSuccess: () => {
          toast.success(t("toasts.commentAdded"));
          setCommentContent("");
        },
        onError: () => toast.error(t("toasts.commentAddFailed")),
      }
    );
  };

  return (
    <div className="">
      <div className="px-5 sm:px-6 pt-4 pb-3 flex items-center justify-between">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
          {t("comments.mostRelevant")}
        </p>
        {onClose && (
          <IconButton
            label={t("comments.close")}
            icon={X}
            iconClassName="size-3.5"
            size="icon-xs"
            onClick={onClose}
            className="text-muted-foreground hover:bg-transparent hover:text-foreground"
          />
        )}
      </div>

      <div className="px-5 sm:px-6 max-h-95 overflow-y-auto">
        {isLoadingComments ? (
          <CommentListSkeleton count={2} />
        ) : (
          <>
            {isError && (
              <QueryErrorState
                variant="inline"
                onRetry={() => { void refetch(); }}
                className="pb-4"
              />
            )}
            {comments.length === 0 ? (
              !isError && <EmptyState message={t("comments.empty")} variant="inline" className="pb-4" />
            ) : (
              <div className="flex flex-col gap-4">
                {comments.map((comment) => (
                  <CommentNode
                    key={comment.id}
                    comment={comment}
                    depth={0}
                    postId={postId}
                    composerUser={composerUser}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {hasNextPage && (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="mt-3 h-auto px-0 pb-4 text-[13px] font-medium"
          >
            {isFetchingNextPage ? t("comments.loading") : t("comments.viewMore")}
          </Button>
        )}
      </div>

      <div className="px-5 sm:px-6 py-3.5 mt-5 border-t border-border/60">
        <CommentComposer
          avatarUser={composerUser}
          value={commentContent}
          onChange={setCommentContent}
          onSubmit={handleCommentSubmit}
          placeholder={t("comments.placeholder")}
          isSubmitting={isSubmittingComment}
          inputRef={composerRef}
        />
      </div>
    </div>
  );
}
