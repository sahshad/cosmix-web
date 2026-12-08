"use client";

import { RefObject, useState } from "react";
import { X } from "lucide-react";
import { EmptyState, IconButton } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useCurrentUser } from "@/features/auth/hooks/useAuth";
import { useComments, useCreateComment, flattenCommentPages } from "../../hooks/useComments";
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
  const [commentContent, setCommentContent] = useState("");
  const { data: currentUser } = useCurrentUser();

  const composerUser: Partial<User> = {
    displayName: currentUser?.displayName ?? "You",
    username: currentUser?.username ?? "you",
    avatarUrl: currentUser?.avatarUrl,
  };

  const {
    data,
    isLoading: isLoadingComments,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useComments(postId);

  const comments = flattenCommentPages(data);

  const { mutate: submitComment, isPending: isSubmittingComment } = useCreateComment(postId);

  const handleCommentSubmit = () => {
    if (!commentContent.trim()) return;
    submitComment(
      { content: commentContent.trim() },
      {
        onSuccess: () => {
          toast.success("Comment added!");
          setCommentContent("");
        },
        onError: () => toast.error("Failed to add comment."),
      }
    );
  };

  return (
    <div className="">
      <div className="px-5 sm:px-6 pt-4 pb-3 flex items-center justify-between">
        <p className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wide">
          Most relevant
        </p>
        {onClose && (
          <IconButton
            label="Close comments"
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
        ) : comments.length === 0 ? (
          <EmptyState message="No comments yet. Be the first to reply." variant="inline" className="pb-4" />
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

        {hasNextPage && (
          <Button
            type="button"
            variant="link"
            size="sm"
            onClick={() => fetchNextPage()}
            disabled={isFetchingNextPage}
            className="mt-3 h-auto px-0 pb-4 text-[13px] font-medium"
          >
            {isFetchingNextPage ? "Loading…" : "View more comments"}
          </Button>
        )}
      </div>

      <div className="px-5 sm:px-6 py-3.5 mt-5 border-t border-border/60">
        <CommentComposer
          avatarUser={composerUser}
          value={commentContent}
          onChange={setCommentContent}
          onSubmit={handleCommentSubmit}
          placeholder="Write a comment..."
          isSubmitting={isSubmittingComment}
          inputRef={composerRef}
        />
      </div>
    </div>
  );
}
