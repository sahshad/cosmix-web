import React from 'react';
import { Users, Star, Activity } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { PanelCard } from '@/components/shared/panel-card';
import { SectionHeader } from '@/components/shared/section-header';
import { cn, formatCount } from '@/lib/utils';
interface ExploreSidebarProps {
  className?: string
}

export function ExploreSidebar({className}:ExploreSidebarProps) {
    const t = useTranslations('explore');
    const locale = useLocale();

    return (
        <div className={cn("space-y-8 hidden lg:block lg:h-full lg:min-h-0 lg:overflow-y-auto lg:pr-1", className)}>
            {/* Top Communities */}
            <PanelCard>
                <SectionHeader icon={Star} label={t('sidebar.topCommunities')} iconColor="#8b5cf6" />
                <div className="space-y-4">
                    {[
                        { name: 'Frontend Devs', members: 124000, color: 'var(--brand-primary)' },
                        { name: 'UI/UX Design', members: 89000, color: '#11a657' },
                        { name: 'Startups', members: 56000, color: '#f8b301' },
                    ].map((community) => (
                        <div key={community.name} className="flex items-center justify-between p-2 -mx-2 rounded-2xl">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-xl bg-linear-to-br from-secondary to-secondary border border-border/50 flex items-center justify-center shrink-0">
                                    <Users className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div>
                                    <p className="font-bold text-[14px] text-foreground">{community.name}</p>
                                    <p className="text-[12px] font-medium text-muted-foreground">{t('sidebar.members', { count: formatCount(community.members, undefined, locale) })}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </PanelCard>

            {/* Popular Topics - List Format */}
            <PanelCard>
                <SectionHeader icon={Activity} label={t('sidebar.popularTopics')} iconColor="#f84b4b" />
                <div className="space-y-4">
                    {[
                        { topic: 'Artificial Intelligence', category: 'Technology' },
                        { topic: 'Remote Work', category: 'Career' },
                        { topic: 'Photography', category: 'Art' },
                        { topic: 'Space Exploration', category: 'Science' },
                    ].map((item) => (
                        <div key={item.topic}>
                            <p className="text-[12px] font-medium text-muted-foreground mb-0.5">{item.category}</p>
                            <p className="font-bold text-[15px] text-foreground">{item.topic}</p>
                        </div>
                    ))}
                </div>
            </PanelCard>
        </div>
    );
}
