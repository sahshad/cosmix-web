'use client';

import { MoreHorizontal, TrendingUp } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { PanelCard } from '@/components/shared/panel-card';
import { SectionHeader } from '@/components/shared/section-header';
import { Button } from '@/components/ui/button';
import { formatCount } from '@/lib/utils';

export interface TrendItem {
  tag: string;
  posts: number;
  color?: string;
  rank: string;
}

const DEFAULT_TRENDS: TrendItem[] = [
  { tag: 'ReactJS', posts: 284000, color: 'var(--brand-primary)', rank: '01' },
  { tag: 'WebDev', posts: 156000, color: '#11a657', rank: '02' },
  { tag: 'CosmixLaunch', posts: 89000, color: '#f8b301', rank: '03' },
  { tag: 'DesignSys', posts: 45000, color: '#f84b4b', rank: '04' },
];

interface TrendingPanelProps {
  trends?: TrendItem[];
  title?: string;
}

export function TrendingPanel({
  trends = DEFAULT_TRENDS,
  title,
}: TrendingPanelProps) {
  const t = useTranslations('widgets');
  const locale = useLocale();
  const resolvedTitle = title ?? t('trendingPanel.title');

  return (
    <PanelCard>
      <SectionHeader icon={TrendingUp} label={resolvedTitle} iconColor="#f8b301" />
      <div className="space-y-4">
        {trends.map((trend) => (
          <Button
            key={trend.tag}
            type="button"
            variant="ghost"
            className="flex h-auto w-full items-center justify-between whitespace-normal rounded-3xl bg-secondary/20 p-4 text-left transition-colors hover:bg-secondary/60 group"
          >
            <div className="flex items-center gap-4">
              <span className="font-bold text-muted-foreground/40 text-lg group-hover:text-foreground transition-colors">
                {trend.rank}
              </span>
              <div>
                <p className="font-bold text-[14px] text-foreground group-hover:text-vivid-blue transition-colors font-sans">
                  #{trend.tag}
                </p>
                <p className="text-[12px] font-medium text-muted-foreground mt-0.5">
                  {t('trendingPanel.posts', { count: formatCount(trend.posts, undefined, locale) })}
                </p>
              </div>
            </div>
            <div className="h-8 w-8 rounded-full bg-background flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all shadow-sm translate-x-[-10px] group-hover:translate-x-0">
              <MoreHorizontal className="size-4 text-foreground" />
            </div>
          </Button>
        ))}
      </div>
    </PanelCard>
  );
}
