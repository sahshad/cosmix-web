import { Compass } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { EmptyState } from '@/components/shared';
import { PostCard, PostData } from '@/features/feed/components';

export function ExploreFeed({ posts, onLike }: { posts: PostData[]; onLike: (postId: number | string, isLiked: boolean) => void }) {
    const t = useTranslations('explore');

    return (
        <div>
            <h2 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-foreground">
                <Compass className="h-5 w-5 text-vivid-yellow" />
                {t('feed.title')}
            </h2>
            {posts.length === 0 ? (
                <EmptyState message={t('feed.empty')} />
            ) : (
                <div className="space-y-8">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} onLike={(postId) => onLike(postId, post.isLiked)} />
                    ))}
                </div>
            )}
        </div>
    );
}
