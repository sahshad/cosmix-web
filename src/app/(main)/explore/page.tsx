'use client';

import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import {
  ExploreSearch,
  TrendingTopics,
  DiscoverCreators,
  ExploreFeed,
  ExploreSidebar,
} from "@/features/explore/components";
import { PostFeedSkeleton } from "@/features/feed/components/post-card-skeleton";
import {
  useInfiniteFeed,
  useLikePost,
  getPostItems,
} from "@/features/feed/hooks/useFeed";
import { flattenInfinitePages } from "@/lib/infinite-query";
import { useInfiniteScroll } from "@/hooks";
import { QueryErrorState } from "@/components/shared";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/components/ui/sidebar";

export default function ExplorePage() {
  const t = useTranslations('feed');
  const {
    data,
    isLoading,
    isError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteFeed(20);
  const posts = flattenInfinitePages(data, getPostItems);
  const { mutate: toggleLike } = useLikePost();
  const { state: sidebarState } = useSidebar();
  const { listRef } = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    threshold: 400,
  });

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
      {/* Main - Explore */}
      <div
        ref={listRef}
        className={cn(
          "max-w-150 space-y-3 sm:space-y-8 min-w-0 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1",
          'transition-[padding] duration-500 ease-in-out',
          sidebarState === 'collapsed' ? "px-8" : ""
        )}
      >
        <ExploreSearch />
        <TrendingTopics />
        <DiscoverCreators />
        {isLoading ? (
          <PostFeedSkeleton />
        ) : isError ? (
          <QueryErrorState onRetry={() => { void refetch(); }} />
        ) : (
          <>
            <ExploreFeed posts={posts} onLike={handleLike} />
            {isFetchingNextPage && (
              <div className="py-4 text-center text-muted-foreground">
                {t('loadingMore')}
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Sidebar - Top Communities & Topics */}
      <ExploreSidebar className={cn(
        'transition-[padding] duration-500 ease-in-out',
        sidebarState === 'collapsed' ? "pl-6" : ""
      )} />
    </div>
  );
}
