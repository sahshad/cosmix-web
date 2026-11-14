'use client';

import { useMemo, useRef, useState } from 'react';
import Link from 'next/link';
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
  const [mode, setMode] = useState<ConversationMode>('direct');
  const [query, setQuery] = useState('');
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const groupAvatarInputRef = useRef<HTMLInputElement>(null);
  const groupAvatar = useAvatarUpload();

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
      onError: () => setPendingId(null),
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
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="gap-0 p-0 sm:max-w-md">
        <DialogHeader className="border-b border-border/70 px-5 py-4 pr-12">
          <DialogTitle>{mode === 'group' ? 'New group' : 'New message'}</DialogTitle>
          <DialogDescription>
            {mode === 'group'
              ? 'Name your group and choose the people you want to add.'
              : 'Pick someone you follow to start a conversation.'}
          </DialogDescription>
        </DialogHeader>

        <div className="flex gap-1 border-b border-border/70 p-2">
          <button
            type="button"
            onClick={() => setMode('direct')}
            className={cn(
              'flex-1 rounded-lg px-3 py-2 text-[12px] font-bold transition-colors',
              mode === 'direct'
                ? 'bg-vivid-blue text-white shadow-sm'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            Direct
          </button>
          <button
            type="button"
            onClick={() => setMode('group')}
            className={cn(
              'flex-1 rounded-lg px-3 py-2 text-[12px] font-bold transition-colors',
              mode === 'group'
                ? 'bg-vivid-blue text-white shadow-sm'
                : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
            )}
          >
            Group
          </button>
        </div>

        {mode === 'group' && (
          <div className="space-y-3 border-b border-border/70 p-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => groupAvatarInputRef.current?.click()}
                disabled={groupAvatar.isUploading}
                aria-label="Upload group avatar"
                className="group relative shrink-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-vivid-blue/30 disabled:cursor-not-allowed"
              >
                <Avatar className="h-14 w-14 rounded-2xl">
                  <AvatarImage
                    src={groupAvatar.avatarUrl}
                    alt="Group avatar"
                    className="object-cover"
                  />
                  <AvatarFallback className="rounded-2xl bg-vivid-blue/10 text-vivid-blue">
                    <UsersRound className="h-5 w-5" />
                  </AvatarFallback>
                </Avatar>
                <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  {groupAvatar.isUploading ? (
                    <Spinner size="sm" />
                  ) : (
                    <ImagePlus className="h-4 w-4" />
                  )}
                </span>
              </button>

              <div className="min-w-0 flex-1">
                <Input
                  value={groupName}
                  onChange={(event) => setGroupName(event.target.value)}
                  placeholder="Group name"
                  aria-label="Group name"
                  maxLength={100}
                  className="h-10 rounded-xl bg-secondary/40 text-[13px] font-semibold shadow-none focus-visible:ring-vivid-blue/20"
                />
                <p className="mt-1.5 text-[10.5px] font-medium text-muted-foreground">
                  Add a photo and a name people will recognize.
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
              placeholder="Search people you follow"
              aria-label="Search people you follow"
              className="h-10 rounded-xl bg-secondary/40 pl-9 text-[13px] font-medium shadow-none focus-visible:ring-vivid-blue/20"
            />
          </div>
          {mode === 'group' && selectedIds.length > 0 && (
            <p className="mt-2 text-[11px] font-semibold text-vivid-blue">
              {selectedIds.length} selected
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
              <p className="text-sm font-bold text-foreground">Could not load people</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="text-xs font-semibold text-vivid-blue hover:underline"
              >
                Try again
              </button>
            </div>
          ) : following.length === 0 ? (
            <div className="flex flex-col items-center gap-3 px-6 py-10 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-vivid-blue/10 text-vivid-blue">
                <UsersRound className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">No one to message yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Follow people and they will show up here.
                </p>
              </div>
              <Link
                href="/explore"
                onClick={() => onOpenChange(false)}
                className="text-xs font-bold text-vivid-blue hover:underline"
              >
                Find people to follow
              </Link>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
              <Search className="h-5 w-5 text-muted-foreground" />
              <p className="text-sm font-bold text-foreground">No matches</p>
              <p className="text-xs text-muted-foreground">Try a different name.</p>
            </div>
          ) : (
            <div className="space-y-0.5">
              {filtered.map((user) => {
                const palette = getAvatarPalette(user.username || user.displayName);
                const isPending = pendingId === user.id;
                const isSelected = selectedIds.includes(user.id);

                if (mode === 'group') {
                  return (
                    <button
                      key={user.id}
                      type="button"
                      onClick={() => toggleSelected(user.id)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors',
                        isSelected ? 'bg-vivid-blue/6' : 'hover:bg-secondary'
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
                            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-vivid-blue" />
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
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => handleStart(user.id)}
                    disabled={!!pendingId}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors',
                      'hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60'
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
                          <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-vivid-blue" />
                        )}
                      </div>
                      <p className="truncate text-[11.5px] font-medium text-muted-foreground">
                        @{user.username}
                      </p>
                    </div>

                    {isPending ? (
                      <Spinner size="sm" className="text-vivid-blue" />
                    ) : (
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {mode === 'group' && (
          <div className="border-t border-border/70 p-3">
            <Button
              type="button"
              onClick={handleCreateGroup}
              disabled={!canCreateGroup}
              className="w-full rounded-xl bg-vivid-blue text-white shadow-md shadow-vivid-blue/20 hover:bg-vivid-blue/90"
            >
              {createGroup.isPending ? (
                <Spinner size="sm" />
              ) : (
                <UsersRound className="h-4 w-4" />
              )}
              Create group
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
