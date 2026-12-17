import React from 'react';
import { Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Card } from '@/components/ui/card';
import { UserListItem } from '@/components/shared';

const suggestedCreators = [
    { name: 'Alex Chen', handle: 'alexchen', avatar: 'alex', bio: 'Frontend Wizard ✨' },
    { name: 'Emma Rodriguez', handle: 'emmarod', avatar: 'emma', bio: 'Product Designer' },
    { name: 'Marcus Lee', handle: 'marcuslee', avatar: 'marcus', bio: 'Backend Engineer 🚀' },
    { name: 'Sarah Johnson', handle: 'sarahj', avatar: 'sarah', bio: 'Tech Writer' },
];

export function DiscoverCreators() {
    const t = useTranslations('explore');

    return (
        <div>
            <h2 className="text-lg font-extrabold mb-4 flex items-center gap-2 text-foreground">
                <Users className="h-5 w-5 text-vivid-green" />
                {t('discoverCreators.title')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {suggestedCreators.map((creator) => (
                    <Card key={creator.handle} className="p-4 border-0 shadow-[0_8px_30px_rgb(0,0,0,0.04)] rounded-2xl bg-card hover:shadow-[0_12px_40px_rgb(0,0,0,0.06)] transition-all">
                        <UserListItem
                            name={creator.name}
                            handle={creator.handle}
                            avatarSeed={creator.avatar}
                            href={`/profile/${creator.handle}`}
                            variant="card"
                            ringColor="#11a657"
                        />
                    </Card>
                ))}
            </div>
        </div>
    );
}
