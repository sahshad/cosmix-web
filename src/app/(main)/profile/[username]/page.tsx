'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { isAxiosError } from 'axios';
import { ProfileHeader, ProfileData, ProfileTabs, ProfileGallery } from '@/features/profile/components';
import { TrendingPanel } from '@/components/widgets/trending-panel';
import { SuggestedUsers } from '@/components/widgets/suggested-users';
import { useCurrentUser } from '@/features/auth/hooks/useAuth';
import { useToggleFollow, useUserByUsername } from '@/features/profile/hooks/useUser';
import { useInfiniteUserPosts, useLikePost, getPostItems } from '@/features/feed/hooks/useFeed';
import { flattenInfinitePages } from '@/lib/infinite-query';
import { useInfiniteScroll } from '@/hooks';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState, QueryErrorState } from '@/components/shared';

export default function UserProfilePage() {
  const t = useTranslations('profile');
  const feedT = useTranslations('feed');
  const { username } = useParams<{ username: string }>();
  const { data: currentUser } = useCurrentUser();
  const {
    data: user,
    isLoading: isUserLoading,
    isError,
    error,
    refetch: refetchUser,
  } = useUserByUsername(username);
  const {
    data,
    isLoading: isPostsLoading,
    isError: isPostsError,
    refetch: refetchPosts,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteUserPosts(user?.id, 10);
  const { mutate: toggleLike } = useLikePost();
  const { mutate: toggleFollow, isPending: isFollowPending } = useToggleFollow();
  const [scrollToPostId, setScrollToPostId] = useState<number | string | null>(null);

  const { listRef } = useInfiniteScroll({
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
    threshold: 400,
  });

  const posts = flattenInfinitePages(data, getPostItems);

  const notFound = isError && isAxiosError(error) && error.response?.status === 404;
  const isMe = !!currentUser && !!user && currentUser.id === user.id;
  const isFollowing = !isMe && !!user?.isFollowing;

  const profile: ProfileData | null = user
    ? {
        id: user.id,
        displayName: user.displayName ?? '',
        username: user.username ?? '',
        avatarUrl: user.avatarUrl ?? '',
        coverImageUrl: user.coverImageUrl,
        bio: user.bio,
        location: user.location,
        website: user.website,
        createdAt: user.createdAt,
        followers: user.followersCount ?? 0,
        following: user.followingCount ?? 0,
        isMe,
        isVerified: user.isVerified ?? false,
      }
    : null;

  const handleLike = (postId: number | string, isLiked: boolean) => {
    toggleLike(
      { id: postId, isLiked },
      { onError: () => toast.error(feedT('toasts.postLikeFailed')) }
    );
  };

  const handleToggleFollow = () => {
    if (!user) return;
    toggleFollow(
      { userId: user.id, isFollowing },
      { onError: () => toast.error(t('toasts.followError')) }
    );
  };

  if (notFound) {
    return (
      <div className="max-w-312.5 mx-auto px-3 py-3 sm:p-6">
        <EmptyState message={t('notFound.message', { username })} />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="max-w-312.5 mx-auto px-3 py-3 sm:p-6">
        <QueryErrorState onRetry={() => { void refetchUser(); }} />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-3 sm:gap-8 px-3 py-3 sm:p-6 max-w-312.5 mx-auto lg:h-svh animate-fade-in-up">
      {/* Left Column */}
      <div ref={listRef} className="space-y-3 sm:space-y-6 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1">
        {isUserLoading || !profile ? (
          <div className="-mx-3 sm:mx-0 rounded-none sm:rounded-[2.5rem] bg-card shadow-[0_12px_45px_rgb(0,0,0,0.04)] overflow-hidden">
            <Skeleton className="h-44 sm:h-56 w-full rounded-none" />
            <div className="px-4 sm:px-8 pb-8 pt-4 space-y-4">
              <Skeleton className="h-28 w-28 sm:h-36 sm:w-36 rounded-[2.5rem] -mt-16 border-[6px] border-background" />
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-32" />
            </div>
          </div>
        ) : (
          <ProfileHeader
            profile={profile}
            isFollowing={isFollowing}
            isFollowPending={isFollowPending}
            onToggleFollow={handleToggleFollow}
          />
        )}
        <ProfileTabs
          posts={posts}
          onLike={handleLike}
          isLoading={isUserLoading || isPostsLoading}
          isFetchingNextPage={isFetchingNextPage}
          isError={isPostsError}
          onRetry={() => { void refetchPosts(); }}
          scrollToPostId={scrollToPostId}
          onScrolledToPost={() => setScrollToPostId(null)}
        />
      </div>

      {/* Right Column */}
      <div className="space-y-3 sm:space-y-8 hidden lg:block lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1">
        <ProfileGallery posts={posts} onSelectPost={setScrollToPostId} />
        <SuggestedUsers title={t('sidebar.picksForYou')} iconColor="var(--brand-primary)" />
        <TrendingPanel
          title={t('sidebar.trendingInCosmos')}
          trends={[
            { tag: 'CosmixDesign', posts: 12000, rank: '01' },
            { tag: 'MatureWeb', posts: 8000, rank: '02' },
          ]}
        />
      </div>
    </div>
  );
}
