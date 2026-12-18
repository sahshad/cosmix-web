'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { WelcomeCard } from '@/components/widgets/welcome-card';
import { RightSidebar } from '@/components/widgets/right-sidebar';
import { CreatePost } from '@/features/feed/components/create-post';
import { PostCard, PostData } from '@/features/feed/components/post-card';
import { PostFeedSkeleton } from '@/features/feed/components/post-card-skeleton';
import { useInfiniteFeed, useLikePost, getPostItems } from '@/features/feed/hooks/useFeed';
import { flattenInfinitePages } from '@/lib/infinite-query';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { useInfiniteScroll } from '@/hooks';
import { EmptyState, QueryErrorState } from '@/components/shared';
import { useSidebar } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';

export default function DashboardPage() {
  const t = useTranslations('feed');
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage
  } = useInfiniteFeed(10);
  const { mutate: toggleLike } = useLikePost();
  const { data: user } = useCurrentUser();
  const { listRef } = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    threshold: 400,
  });
  const { state: sidebarState } = useSidebar()

  const posts = flattenInfinitePages(data, getPostItems);
  const handleLike = (postId: number | string, isLiked: boolean) => {
    toggleLike(
      { id: postId, isLiked },
      { onError: () => toast.error(t('toasts.postLikeFailed')) }
    );
  };

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-3 sm:gap-8 px-3 py-3 sm:p-6 max-w-312.5 mx-auto lg:h-svh animate-fade-in-up min-w-0',
        'transition-[grid-template-columns] duration-500 ease-in-out',
        sidebarState === 'collapsed'
          ? 'lg:grid-cols-[minmax(0,1fr)_480px]'
          : 'lg:grid-cols-[minmax(0,1fr)_380px]'
      )}
    >

      {/* Main - Gereeting & Feed */}
      <div ref={listRef}
        className={cn(
          "space-y-3 sm:space-y-8 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1 min-w-0",
          'transition-[padding] duration-500 ease-in-out',
          sidebarState === 'collapsed' ? "px-8" : ""
        )}
      >
        <WelcomeCard name={user?.displayName || undefined} />
        <CreatePost />

        <div className="space-y-3 sm:space-y-8">
          {isLoading ? (
            <PostFeedSkeleton />
          ) : isError ? (
            <QueryErrorState onRetry={() => { void refetch(); }} />
          ) : posts.length === 0 ? (
            <EmptyState message={t('empty')} />
          ) : (
            <>
              {posts.map((post: PostData) => (
                <PostCard
                  key={post.id}
                  onLike={() => handleLike(post.id, post.isLiked)}
                  post={post}
                />
              ))}
              {isFetchingNextPage && (
                <div className="py-4 text-center text-muted-foreground">
                  {t('loadingMore')}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Sidebar - Trending & Top pick */}
      <RightSidebar className={cn(
        'transition-[padding] duration-500 ease-in-out',
        sidebarState === 'collapsed' ? "pl-6" : ""
      )} />
    </div>
  );
}
