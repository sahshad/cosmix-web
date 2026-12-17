'use client';

import { useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { Link } from '@/i18n/navigation';
import {
  BadgeCheck,
  Check,
  ChevronRight,
  ImagePlus,
  Search,
  UsersRound,
} from 'lucide-react';
import { Spinner, UserAvatar } from '@/components/shared';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useFollowing } from '@/features/profile/hooks/useUser';
import { cn, getAvatarPalette, getInitials } from '@/lib/utils';
import {
  useCreateDirectConversation,
  useCreateGroupConversation,
} from '../hooks/useMessaging';
import { useAvatarUpload } from '../hooks/useAvatarUpload';
import type { Conversation } from '../types';

type ConversationMode = 'direct' | 'group';

interface NewConversationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentUserId?: string;
  onCreated: (conversation: Conversation) => void;
}

export function NewConversationDialog({
  open,
  onOpenChange,
  currentUserId,
  onCreated,
}: NewConversationDialogProps) {
  const t = useTranslations('messaging');
  const [mode, setMode] = useState<ConversationMode>('direct');
  const [query, setQuery] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const groupAvatarInputRef = useRef<HTMLInputElement>(null);
  const groupAvatar = useAvatarUpload({
    onError: (message) => toast.error(message || t('toasts.uploadFailed')),
  });

  const { data: following = [], isLoading, isError, refetch } = useFollowing(
    open ? currentUserId : undefined
  );
  const createConversation = useCreateDirectConversation();
  const createGroup = useCreateGroupConversation();

  const resetState = () => {
    setMode('direct');
    setQuery('');
    setPendingId(null);
    setGroupName('');
    setSelectedIds([]);
    groupAvatar.reset();
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      resetState();
    }
    onOpenChange(nextOpen);
  };

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return following;

    return following.filter((user) =>
      [user.displayName, user.username].filter(Boolean).join(' ').toLowerCase().includes(term)
    );
  }, [following, query]);

  const handleStart = (participantId: string) => {
    if (pendingId) return;

    setPendingId(participantId);
    createConversation.mutate(participantId, {
      onSuccess: ({ conversation }) => {
        if (conversation) {
          onCreated(conversation);
          handleOpenChange(false);
        }
        setPendingId(null);
      },
      onError: () => {
        setPendingId(null);
        toast.error(t('toasts.startConversationFailed'));
      },
    });
  };

  const toggleSelected = (userId: string) => {
    setSelectedIds((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId]
    );
  };

  const handleGroupAvatarChange = (file?: File) => {
    if (!file) return;
    void groupAvatar.handleFile(file);
  };

  const canCreateGroup =
    groupName.trim().length > 0 &&
    selectedIds.length > 0 &&
    !createGroup.isPending &&
    !groupAvatar.isUploading;

  const handleCreateGroup = () => {
    if (!canCreateGroup) return;

    createGroup.mutate(
      {
        name: groupName.trim(),
        participantIds: selectedIds,
        ...(groupAvatar.avatarUrl ? { avatarUrl: groupAvatar.avatarUrl } : {}),
      },
      {
        onSuccess: ({ conversation }) => {
          setPendingId(null);
          if (conversation) {
            groupAvatar.commit();
            onCreated(conversation);
          }
          handleOpenChange(false);
        },
        onError: () => toast.error(t('toasts.createGroupFailed')),
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="border-b border-border/70 px-5 py-4 pr-12">
          <DialogTitle>
            {mode === 'group'
              ? t('newConversation.groupTitle')
              : t('newConversation.title')}
          </DialogTitle>
          <DialogDescription>
            {mode === 'group'
              ? t('newConversation.groupDescription')
              : t('newConversation.directDescription')}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1 border-b border-border/70 p-2">
          <Button
            type="button"
            size="sm"
            variant={mode === 'direct' ? 'brand' : 'ghost'}
            onClick={() => setMode('direct')}
            className={cn(
              'h-auto flex-1 rounded-lg px-3 py-2 text-[12px] font-bold shadow-none',
              mode !== 'direct' && 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            {t('newConversation.directTab')}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={mode === 'group' ? 'brand' : 'ghost'}
            onClick={() => setMode('group')}
            className={cn(
              'h-auto flex-1 rounded-lg px-3 py-2 text-[12px] font-bold shadow-none',
              mode !== 'group' && 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            {t('newConversation.groupTab')}
          </Button>
        </div>

        {mode === 'group' && (
          <div className="space-y-3 border-b border-border/70 p-3">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="ghost"
                onClick={() => groupAvatarInputRef.current?.click()}
                disabled={groupAvatar.isUploading}
                aria-label={t('newConversation.uploadAvatarAria')}
                className="group relative h-auto w-auto shrink-0 rounded-2xl p-0 hover:bg-transparent"
              >
                <Avatar className="h-14 w-14 rounded-2xl">
                  <AvatarImage
                    src={groupAvatar.avatarUrl}
                    alt={t('newConversation.avatarAlt')}
                    className="object-cover"
                  />
                  <AvatarFallback className="rounded-2xl bg-vivid-blue/10 text-vivid-blue">
                    <UsersRound className="size-5" />
                  </AvatarFallback>
                </Avatar>
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {groupAvatar.isUploading ? (
                    <Spinner size="sm" />
                  ) : (
                    <ImagePlus className="size-4" />
                  )}
                </span>
              </Button>

              <div className="min-w-0 flex-1">
                <Input
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  placeholder={t('newConversation.groupNamePlaceholder')}
                  aria-label={t('newConversation.groupNameAria')}
                  maxLength={100}
                  className="h-10 rounded-xl bg-secondary/40 text-[13px] font-semibold shadow-none focus-visible:ring-vivid-blue/20"
                />
                <p className="mt-1.5 text-[10.5px] font-medium text-muted-foreground">
                  {t('newConversation.groupHint')}
                </p>
              </div>
            </div>

            <input
              ref={groupAvatarInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => {
                handleGroupAvatarChange(event.target.files?.[0]);
                event.target.value = '';
              }}
            />
          </div>
        )}

        <div className="border-b border-border/70 p-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('newConversation.searchPlaceholder')}
              aria-label={t('newConversation.searchAria')}
              className="h-10 rounded-xl bg-secondary/40 pl-9 text-[13px] font-medium shadow-none focus-visible:ring-vivid-blue/20"
            />
          </div>
          {mode === 'group' && selectedIds.length > 0 && (
            <p className="mt-2 text-[11px] font-semibold text-vivid-blue">
              {t('newConversation.selectedCount', { count: selectedIds.length })}
            </p>
          )}
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2" style={{ maxHeight: '22rem' }}>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Spinner size="lg" className="text-vivid-blue" />
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <p className="text-sm font-bold text-foreground">
                {t('newConversation.loadPeopleError')}
              </p>
              <Button
                type="button"
                variant="link"
                size="sm"
                onClick={() => refetch()}
                className="h-auto px-0 text-xs font-semibold text-vivid-blue"
              >
                {t('newConversation.tryAgain')}
              </Button>
            </div>
          ) : following.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-vivid-blue/10 text-vivid-blue">
                <UsersRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">
                  {t('newConversation.emptyTitle')}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {t('newConversation.emptyDescription')}
                </p>
              </div>
              <Link
                href="/explore"
                onClick={() => onOpenChange(false)}
                className="text-xs font-bold text-vivid-blue hover:underline"
              >
                {t('newConversation.findPeople')}
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <Search className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm font-bold text-foreground">
                {t('newConversation.noMatchesTitle')}
              </p>
              <p className="text-xs text-muted-foreground">
                {t('newConversation.noMatchesDescription')}
              </p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((user) => {
                const palette = getAvatarPalette(user.username || user.displayName);
                const isPending = pendingId === user.id;
                const isSelected = selectedIds.includes(user.id);

                if (mode === 'group') {
                  return (
                    <Button
                      key={user.id}
                      type="button"
                      variant="ghost"
                      onClick={() => toggleSelected(user.id)}
                      aria-pressed={isSelected}
                      className={cn(
                        'flex h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-xl px-2.5 py-2.5 text-left',
                        isSelected
                          ? 'bg-vivid-blue/6 hover:bg-vivid-blue/6'
                          : 'hover:bg-secondary'
                      )}
                    >
                      <UserAvatar
                        src={user.avatarUrl}
                        alt={user.displayName}
                        fallback={getInitials(user.displayName)}
                        size="md"
                        imageClassName="object-cover"
                        fallbackClassName={cn(palette.bg, palette.text, 'font-semibold')}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1.5">
                          <p className="truncate text-[13px] font-bold text-foreground">
                            {user.displayName}
                          </p>
                          {user.isVerified && (
                            <BadgeCheck className="size-3.5 shrink-0 text-vivid-blue" />
                          )}
                        </div>
                        <p className="truncate text-[11.5px] font-medium text-muted-foreground">
                          @{user.username}
                        </p>
                      </div>

                      <span
                        className={cn(
                          'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors',
                          isSelected
                            ? 'border-vivid-blue bg-vivid-blue text-white'
                            : 'border-border bg-background text-transparent'
                        )}
                      >
                        <Check className="size-3.5" />
                      </span>
                    </Button>
                  );
                }

                return (
                  <Button
                    key={user.id}
                    type="button"
                    variant="ghost"
                    onClick={() => handleStart(user.id)}
                    disabled={!!pendingId}
                    className="flex h-auto w-full items-center justify-start gap-3 whitespace-normal rounded-xl px-2.5 py-2.5 text-left hover:bg-secondary"
                  >
                    <UserAvatar
                      src={user.avatarUrl}
                      alt={user.displayName}
                      fallback={getInitials(user.displayName)}
                      size="md"
                      imageClassName="object-cover"
                      fallbackClassName={cn(palette.bg, palette.text, 'font-semibold')}
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex min-w-0 items-center gap-1.5">
                        <p className="truncate text-[13px] font-bold text-foreground">
                          {user.displayName}
                        </p>
                        {user.isVerified && (
                          <BadgeCheck className="size-3.5 shrink-0 text-vivid-blue" />
                        )}
                      </div>
                      <p className="truncate text-[11.5px] font-medium text-muted-foreground">
                        @{user.username}
                      </p>
                    </div>

                    {isPending ? (
                      <Spinner size="sm" className="text-vivid-blue" />
                    ) : (
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                    )}
                  </Button>
                );
              })}
            </div>
          )}
        </div>

        {mode === 'group' && (
          <div className="border-t border-border/70 p-3">
            <Button
              type="button"
              variant="brand"
              loading={createGroup.isPending}
              loadingText={t('newConversation.createGroup')}
              onClick={handleCreateGroup}
              disabled={!canCreateGroup}
              className="w-full rounded-xl"
            >
              <UsersRound className="size-4" />
              {t('newConversation.createGroup')}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
