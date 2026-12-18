'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PostCard, PostData } from '@/features/feed/components/post-card';
import { PostFeedSkeleton } from '@/features/feed/components/post-card-skeleton';
import { EmptyState, QueryErrorState } from '@/components/shared';
import { cn } from '@/lib/utils';

interface ProfileTabsProps {
  posts: PostData[];
  onLike: (postId: number | string, isLiked: boolean) => void;
  isLoading?: boolean;
  /** Post to scroll to and briefly highlight (e.g. from clicking a gallery thumbnail). */
  scrollToPostId?: number | string | null;
  onScrolledToPost?: () => void;
  isFetchingNextPage?: boolean;
  isError?: boolean;
  onRetry?: () => void;
}

const tabTriggerClass =
  'flex rounded-none border-0 border-b-2 border-transparent bg-transparent shadow-1px px-1 py-3.5 font-bold text-[13px] uppercase tracking-wider text-muted-foreground shadow-none transition-colors ' +
  'data-[state=active]:bg-transparent  data-[state=active]:border-vivid-blue ' +
  'dark:data-[state=active]:bg-transparent dark:data-[state=active]:border-vivid-blue';

function PostsPanel({ posts, onLike, isLoading, isFetchingNextPage, isError, onRetry }: ProfileTabsProps) {
  const t = useTranslations('profile');
  if (isLoading) return <PostFeedSkeleton count={2} className="space-y-6" />;
  if (isError) return <QueryErrorState onRetry={onRetry} />;
  if (posts.length === 0) return <EmptyState message={t('tabs.emptyPosts')} />;
  return (
    <div className="space-y-6">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={(postId) => onLike(postId, post.isLiked)} />
      ))}
      {isFetchingNextPage && (
        <div className="py-4 text-center text-muted-foreground">
          {t('tabs.loadingMore')}
        </div>
      )}
    </div>
  );
}

export function ProfileTabs({
  posts,
  onLike,
  isLoading,
  scrollToPostId,
  onScrolledToPost,
  isFetchingNextPage,
  isError,
  onRetry,
}: ProfileTabsProps) {
  const t = useTranslations('profile');
  const trackRef = useRef<HTMLDivElement>(null);
  const desktopPostsRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [desktopTab, setDesktopTab] = useState('posts');

  const handleScroll = () => {
    const track = trackRef.current;
    if (!track || track.clientWidth === 0) return;
    setActiveIndex(Math.round(track.scrollLeft / track.clientWidth));
  };

  useEffect(() => {
    if (scrollToPostId == null) return;
    setDesktopTab('posts');

    const raf = requestAnimationFrame(() => {
      const el = desktopPostsRef.current?.querySelector<HTMLElement>(
        `[data-post-id="${scrollToPostId}"]`
      );
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('ring-2', 'ring-vivid-blue');
        setTimeout(() => el.classList.remove('ring-2', 'ring-vivid-blue'), 1500);
      }
      onScrolledToPost?.();
    });

    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scrollToPostId]);

  return (
    <>
      {/* Mobile: swipe between panels, no tab labels */}
      <div className="sm:hidden">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto snap-x snap-mandatory scroll-smooth"
        >
          <div className="w-full shrink-0 snap-center">
            <PostsPanel
              posts={posts}
              onLike={onLike}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              isError={isError}
              onRetry={onRetry}
            />
          </div>
          <div className="w-full shrink-0 snap-center">
            <EmptyState message={t('tabs.emptyReplies')} />
          </div>
          <div className="w-full shrink-0 snap-center">
            <EmptyState message={t('tabs.emptyLikes')} />
          </div>
        </div>
        <div className="flex items-center justify-center gap-1.5 mt-4">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={cn(
                'h-1.5 rounded-full transition-all',
                index === activeIndex ? 'w-4 bg-vivid-blue' : 'w-1.5 bg-border'
              )}
            />
          ))}
        </div>
      </div>

      {/* Desktop/tablet: standard tabs */}
      <Tabs value={desktopTab} onValueChange={setDesktopTab} className="w-full hidden sm:block">
        <TabsList className="w-full h-auto rounded-none bg-transparent justify-start gap-0 p-0 shadow-none">
          <TabsTrigger value="posts" className={tabTriggerClass}>
            {t('tabs.posts')}
          </TabsTrigger>
          <TabsTrigger value="replies" className={tabTriggerClass}>
            {t('tabs.replies')}
          </TabsTrigger>
          <TabsTrigger value="likes" className={tabTriggerClass}>
            {t('tabs.likes')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts" className="mt-6">
          <div ref={desktopPostsRef}>
            <PostsPanel
              posts={posts}
              onLike={onLike}
              isLoading={isLoading}
              isFetchingNextPage={isFetchingNextPage}
              isError={isError}
              onRetry={onRetry}
            />
          </div>
        </TabsContent>
        <TabsContent value="replies">
          <EmptyState message={t('tabs.emptyReplies')} />
        </TabsContent>
        <TabsContent value="likes">
          <EmptyState message={t('tabs.emptyLikes')} />
        </TabsContent>
      </Tabs>
    </>
  );
}
