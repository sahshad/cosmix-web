'use client';

import { useMemo, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { BadgeCheck, MessageCircle, Search, SquarePen, UsersRound } from 'lucide-react';
import { UserAvatar } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { cn, formatCount, formatRelativeTime } from '@/lib/utils';
import {
  getConversationPartner,
  getConversationPreview,
  getConversationTitle,
  isGroupConversation,
} from '../lib/conversation';
import { useAvatar } from '../hooks/useAvatar';
import type { Conversation } from '../types';

interface ConversationListProps {
  conversations: Conversation[];
  currentUserId?: string;
  selectedId?: string | null;
  unreadCount: number;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  onSelect: (conversation: Conversation) => void;
  onNewConversation: () => void;
  className?: string;
}

function ConversationRowSkeleton() {
  return (
    <div className="flex items-start gap-3 px-3 py-3">
      <Skeleton className="h-11 w-11 shrink-0 rounded-full" />
      <div className="flex-1 space-y-2 pt-1">
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-3.5 w-28" />
          <Skeleton className="h-3 w-8" />
        </div>
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  );
}

interface ConversationRowItemProps {
  conversation: Conversation;
  currentUserId?: string;
  isSelected: boolean;
  onSelect: (conversation: Conversation) => void;
}

function ConversationRowItem({
  conversation,
  currentUserId,
  isSelected,
  onSelect,
}: ConversationRowItemProps) {
  const t = useTranslations('messaging');
  const locale = useLocale();
  const isGroup = isGroupConversation(conversation);
  const partner = getConversationPartner(conversation, currentUserId);
  const title = getConversationTitle(conversation, currentUserId, t);
  const preview = getConversationPreview(conversation, currentUserId, t);
  const avatar = useAvatar(conversation, currentUserId);
  const unread = conversation.unreadCount > 0;
  const time = formatRelativeTime(
    conversation.lastMessage?.createdAt ||
      conversation.updatedAt ||
      conversation.createdAt,
    locale
  );

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={() => onSelect(conversation)}
      aria-current={isSelected ? 'true' : undefined}
      className={cn(
        'relative flex h-auto w-full items-start justify-start gap-3 whitespace-normal rounded-xl px-2.5 py-2.5 text-left transition-colors sm:rounded-2xl sm:px-3 sm:py-3',
        isSelected ? 'bg-vivid-blue/6 hover:bg-vivid-blue/6' : 'hover:bg-secondary/60'
      )}
    >
      {isSelected && (
        <span className="absolute left-0 top-1/2 h-5 w-0.75 -translate-y-1/2 rounded-full bg-vivid-blue" />
      )}

      <div className="relative shrink-0">
        <UserAvatar
          src={avatar.src}
          alt={avatar.alt}
          fallback={avatar.fallback}
          size="lg"
          className="h-10 w-10 sm:h-11 sm:w-11"
          imageClassName="object-cover"
          fallbackClassName={cn(
            avatar.palette.bg,
            avatar.palette.text,
            'font-semibold'
          )}
        />
        {isGroup && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-background bg-vivid-blue text-white">
            <UsersRound className="h-2.5 w-2.5" />
          </span>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1">
            <p className="truncate text-[13px] font-bold text-foreground">{title}</p>
            {!isGroup && partner?.isVerified && (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-vivid-blue" />
            )}
          </div>
          <span className="shrink-0 text-[10px] font-semibold text-muted-foreground sm:text-[10.5px]">
            {time}
          </span>
        </div>

        <div className="mt-0.5 flex items-center justify-between gap-2">
          <p
            className={cn(
              'truncate text-[11.5px] sm:text-[12px]',
              unread ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'
            )}
          >
            {preview}
          </p>
          {unread && (
            <span className="flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-vivid-blue px-1.5 text-[10px] font-bold text-white">
              {formatCount(conversation.unreadCount, { max: 99 }, locale)}
            </span>
          )}
        </div>
      </div>
    </Button>
  );
}

export function ConversationList({
  conversations,
  currentUserId,
  selectedId,
  unreadCount,
  isLoading,
  isError,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  onSelect,
  onNewConversation,
  className,
}: ConversationListProps) {
  const t = useTranslations('messaging');
  const locale = useLocale();
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return conversations;

    return conversations.filter((conversation) => {
      const haystack = [
        getConversationTitle(conversation, currentUserId, t),
        conversation.name,
        ...conversation.participants.flatMap((participant) => [
          participant.displayName,
          participant.username,
        ]),
        conversation.lastMessage?.content,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      return haystack.includes(term);
    });
  }, [conversations, currentUserId, query, t]);

  return (
    <aside
      className={cn(
        'h-full min-h-0 flex-col overflow-hidden bg-background sm:rounded-md sm:border sm:border-border sm:bg-card sm:shadow-[0_12px_45px_rgb(0,0,0,0.04)]',
        className
      )}
    >
      <div className="shrink-0 px-4 pb-3 pt-4 sm:px-5 sm:pt-5">
        <div className="flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-vivid-blue/10 text-vivid-blue">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h1 className="truncate text-lg font-black tracking-tight text-foreground">
                {t('list.title')}
              </h1>
              <p className="truncate text-[11px] font-semibold text-muted-foreground">
                {unreadCount > 0
                  ? t('list.unread', {
                      count: formatCount(unreadCount, { max: 99 }, locale),
                    })
                  : t('list.yourConversations')}
              </p>
            </div>
          </div>

          <TooltipProvider delayDuration={200}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  type="button"
                  size="icon-sm"
                  variant="secondary"
                  aria-label={t('list.newMessage')}
                  onClick={onNewConversation}
                  className="rounded-full text-foreground hover:bg-vivid-blue hover:text-white transition-colors"
                >
                  <SquarePen className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">{t('list.newMessage')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>

        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t('list.searchPlaceholder')}
            aria-label={t('list.searchAria')}
            className="h-10 rounded-xl border-border/70 bg-secondary/40 pl-9 text-[13px] font-medium shadow-none focus-visible:ring-vivid-blue/20"
          />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-1.5 sm:py-2">
        {isLoading ? (
          <div className="space-y-1">
            {Array.from({ length: 6 }).map((_, index) => (
              <ConversationRowSkeleton key={index} />
            ))}
          </div>
        ) : isError ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-vivid-red/10 text-vivid-red">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                {t('list.loadErrorTitle')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('list.loadErrorDescription')}
              </p>
            </div>
            <Button size="sm" variant="secondary" onClick={onRetry}>
              {t('list.tryAgain')}
            </Button>
          </div>
        ) : conversations.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-vivid-blue/10 text-vivid-blue">
              <MessageCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-foreground">
                {t('list.emptyTitle')}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {t('list.emptyDescription')}
              </p>
            </div>
            <Button size="sm" onClick={onNewConversation} className="bg-vivid-blue text-white">
              {t('list.newMessage')}
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
            <Search className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-bold text-foreground">{t('list.noMatchesTitle')}</p>
            <p className="text-xs text-muted-foreground">
              {t('list.noMatchesDescription')}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            {filtered.map((conversation) => (
              <ConversationRowItem
                key={conversation.id}
                conversation={conversation}
                currentUserId={currentUserId}
                isSelected={conversation.id === selectedId}
                onSelect={onSelect}
              />
            ))}
          </div>
        )}
      </div>

      {hasNextPage && (
        <div className="shrink-0 border-t border-border/70 p-2.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLoadMore}
            disabled={isFetchingNextPage}
            className="w-full rounded-xl text-xs font-semibold text-muted-foreground hover:text-foreground"
          >
            {isFetchingNextPage ? t('list.loading') : t('list.loadMore')}
          </Button>
        </div>
      )}

    </aside>
  );
}
