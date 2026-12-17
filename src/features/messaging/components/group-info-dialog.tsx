'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Camera,
  Check,
  Crown,
  Search,
  ShieldCheck,
  UserMinus,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { toast } from 'sonner';
import { ConfirmDialog, IconButton, Spinner, UserAvatar } from '@/components/shared';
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
  canManageGroup,
  getConversationMemberCount,
  getConversationTitle,
  type MessagingTranslator,
} from '../lib/conversation';
import { useAvatarUpload } from '../hooks/useAvatarUpload';
import {
  useAddGroupParticipants,
  useLeaveGroupConversation,
  useRemoveGroupParticipant,
  useUpdateGroupConversation,
} from '../hooks/useMessaging';
import type { Conversation, MessagingUser } from '../types';

interface GroupInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversation: Conversation | null;
  currentUserId?: string;
  onUpdated: (conversation: Conversation) => void;
  onLeft: () => void;
}

function roleLabel(role: string | undefined, t: MessagingTranslator): string {
  if (role === 'owner') return t('conversation.roles.owner');
  if (role === 'admin') return t('conversation.roles.admin');
  return t('conversation.roles.member');
}

function roleIcon(role?: string) {
  if (role === 'owner') return Crown;
  if (role === 'admin') return ShieldCheck;
  return null;
}

export function GroupInfoDialog({
  open,
  onOpenChange,
  conversation,
  currentUserId,
  onUpdated,
  onLeft,
}: GroupInfoDialogProps) {
  const t = useTranslations('messaging');
  const [name, setName] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [addQuery, setAddQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [memberToRemove, setMemberToRemove] = useState<MessagingUser | null>(null);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const avatarUpload = useAvatarUpload({
    onError: (message) => toast.error(message || t('toasts.uploadFailed')),
  });

  const { data: following = [] } = useFollowing(open ? currentUserId : undefined);
  const updateGroup = useUpdateGroupConversation(conversation?.id);
  const addParticipants = useAddGroupParticipants(conversation?.id);
  const removeParticipant = useRemoveGroupParticipant(conversation?.id);
  const leaveGroup = useLeaveGroupConversation();

  const memberIds = useMemo(
    () => new Set(conversation?.participants.map((participant) => participant.id) ?? []),
    [conversation?.participants]
  );

  const canManage = conversation ? canManageGroup(conversation) : false;
  const originalName = conversation?.name?.trim() ?? '';
  const originalAvatarUrl = conversation?.avatarUrl ?? '';
  const nameChanged = name.trim() !== originalName;
  const avatarChanged = avatarUpload.avatarUrl !== originalAvatarUrl;
  const hasChanges = nameChanged || avatarChanged;
  const canSave =
    canManage &&
    name.trim().length > 0 &&
    hasChanges &&
    !avatarUpload.isUploading &&
    !updateGroup.isPending;

  const addMembersLabel = t('group.addMembers', { count: selectedIds.length });

  const availableFollowing = useMemo(() => {
    const term = addQuery.trim().toLowerCase();
    return following.filter((user) => {
      if (memberIds.has(user.id)) return false;
      if (!term) return true;
      return [user.displayName, user.username]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(term);
    });
  }, [following, addQuery, memberIds]);

  useEffect(() => {
    if (!open || !conversation) return;

    setName(conversation.name ?? '');
    setAddOpen(false);
    setAddQuery('');
    setSelectedIds([]);
    setMemberToRemove(null);
    setLeaveOpen(false);
    avatarUpload.reset(conversation.avatarUrl ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, conversation?.id]);

  if (!conversation) return null;

  const title = getConversationTitle(conversation, currentUserId, t);
  const memberCount = getConversationMemberCount(conversation);
  const currentRoleLabel = roleLabel(conversation.currentUserRole, t);
  const palette = getAvatarPalette(conversation.name || title);
  const avatarSrc = avatarUpload.avatarUrl || originalAvatarUrl;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      setAddOpen(false);
      setAddQuery('');
      setSelectedIds([]);
      setMemberToRemove(null);
      setLeaveOpen(false);
      avatarUpload.reset();
    }
    onOpenChange(nextOpen);
  };

  const handleAvatarFile = (file?: File) => {
    if (!file) return;
    void avatarUpload.handleFile(file);
  };

  const handleSave = () => {
    if (!canSave) return;

    updateGroup.mutate(
      {
        name: name.trim(),
        avatarUrl: avatarUpload.avatarUrl || undefined,
      },
      {
        onSuccess: ({ conversation: updated }) => {
          if (!updated) return;

          avatarUpload.commit();
          avatarUpload.reset(updated.avatarUrl ?? '');
          onUpdated(updated);
          toast.success(t('toasts.groupUpdated'));
        },
        onError: () => toast.error(t('toasts.updateGroupFailed')),
      }
    );
  };

  const toggleSelected = (userId: string) => {
    setSelectedIds((current) =>
      current.includes(userId)
        ? current.filter((id) => id !== userId)
        : [...current, userId]
    );
  };

  const handleAddMembers = () => {
    if (selectedIds.length === 0) return;

    addParticipants.mutate(selectedIds, {
      onSuccess: ({ conversation: updated }) => {
        if (updated) onUpdated(updated);
        setSelectedIds([]);
        setAddQuery('');
        setAddOpen(false);
        toast.success(t('toasts.membersAdded'));
      },
      onError: () => toast.error(t('toasts.addMembersFailed')),
    });
  };

  const handleRemoveMember = () => {
    if (!memberToRemove) return;

    removeParticipant.mutate(memberToRemove.id, {
      onSuccess: () => {
        onUpdated({
          ...conversation,
          participants: conversation.participants.filter(
            (participant) => participant.id !== memberToRemove.id
          ),
        });
        toast.success(t('toasts.memberRemoved'));
        setMemberToRemove(null);
      },
      onError: () => toast.error(t('toasts.removeMemberFailed')),
    });
  };

  const handleLeave = () => {
    leaveGroup.mutate(conversation.id, {
      onSuccess: () => {
        setLeaveOpen(false);
        onLeft();
        onOpenChange(false);
        toast.success(t('toasts.leftGroup'));
      },
      onError: () => toast.error(t('toasts.leaveGroupFailed')),
    });
  };

  return (
    <>
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="gap-0 p-0 sm:max-w-md">
          <DialogHeader className="border-b border-border/70 px-5 py-4 pr-12">
            <DialogTitle>{t('group.infoTitle')}</DialogTitle>
            <DialogDescription>
              {t('conversation.memberCount', { count: memberCount })}
            </DialogDescription>
          </DialogHeader>

          <div className="min-h-0 flex-1 overflow-y-auto" style={{ maxHeight: '70dvh' }}>
            <div className="space-y-4 border-b border-border/70 p-4">
              <div className="flex items-start gap-3">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={!canManage || avatarUpload.isUploading}
                  aria-label={
                    canManage ? t('group.changeAvatar') : t('group.avatarAria')
                  }
                  className={cn(
                    'group relative h-auto w-auto shrink-0 rounded-2xl p-0 hover:bg-transparent',
                    !canManage && 'cursor-default'
                  )}
                >
                  <Avatar className="h-16 w-16 rounded-2xl">
                    <AvatarImage
                      src={avatarSrc}
                      alt={title}
                      className="object-cover"
                    />
                    <AvatarFallback
                      className={cn(
                        palette.bg,
                        palette.text,
                        'rounded-2xl text-base font-semibold'
                      )}
                    >
                      {getInitials(title)}
                    </AvatarFallback>
                  </Avatar>
                  {canManage && (
                    <span className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/35 text-white opacity-0 transition-opacity group-hover:opacity-100">
                      {avatarUpload.isUploading ? (
                        <Spinner size="sm" />
                      ) : (
                        <Camera className="size-4" />
                      )}
                    </span>
                  )}
                </Button>

                <div className="min-w-0 flex-1">
                  {canManage ? (
                    <Input
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      maxLength={100}
                      aria-label={t('group.nameAria')}
                      className="h-10 rounded-xl bg-secondary/40 text-[13px] font-semibold shadow-none focus-visible:ring-vivid-blue/20"
                    />
                  ) : (
                    <p className="truncate pt-2 text-[15px] font-black text-foreground">
                      {title}
                    </p>
                  )}
                  <p className="mt-1.5 text-[10.5px] font-medium text-muted-foreground">
                    {conversation.createdBy === currentUserId
                      ? t('group.roleCreatedByYou', { role: currentRoleLabel })
                      : currentRoleLabel}
                  </p>
                </div>
              </div>

              <input
                ref={avatarInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  handleAvatarFile(event.target.files?.[0]);
                  event.target.value = '';
                }}
              />

              {canManage && (
                <div className="flex justify-end">
                  <Button
                    type="button"
                    size="sm"
                    variant="brand"
                    loading={updateGroup.isPending}
                    loadingText={t('group.saveChanges')}
                    onClick={handleSave}
                    disabled={!canSave}
                    className="rounded-lg"
                  >
                    <Check className="size-3.5" />
                    {t('group.saveChanges')}
                  </Button>
                </div>
              )}
            </div>

            <div className="border-b border-border/70 p-4">
              <div className="mb-3 flex items-center justify-between gap-3">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  {t('group.members')}
                </p>
                {canManage && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    onClick={() => setAddOpen((current) => !current)}
                    className="h-8 rounded-full px-3 text-[11px] font-semibold"
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    {t('group.add')}
                  </Button>
                )}
              </div>

              {addOpen && canManage && (
                <div className="mb-3 rounded-2xl border border-border/70 bg-secondary/20 p-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      value={addQuery}
                      onChange={(event) => setAddQuery(event.target.value)}
                      placeholder={t('group.searchPeoplePlaceholder')}
                      aria-label={t('group.searchPeopleAria')}
                      className="h-9 rounded-xl bg-background pl-8 text-[12px] shadow-none"
                    />
                  </div>

                  <div className="mt-2 max-h-44 space-y-0.5 overflow-y-auto">
                    {availableFollowing.length === 0 ? (
                      <p className="px-2 py-3 text-center text-[11px] text-muted-foreground">
                        {t('group.noMorePeople')}
                      </p>
                    ) : (
                      availableFollowing.map((user) => {
                        const isSelected = selectedIds.includes(user.id);
                        const userPalette = getAvatarPalette(
                          user.username || user.displayName
                        );

                        return (
                          <Button
                            key={user.id}
                            type="button"
                            variant="ghost"
                            onClick={() => toggleSelected(user.id)}
                            aria-pressed={isSelected}
                            className={cn(
                              'flex h-auto w-full items-center justify-start gap-2.5 whitespace-normal rounded-lg px-2 py-2 text-left',
                              isSelected
                                ? 'bg-vivid-blue/6 hover:bg-vivid-blue/6'
                                : 'hover:bg-secondary'
                            )}
                          >
                            <UserAvatar
                              src={user.avatarUrl}
                              alt={user.displayName}
                              fallback={getInitials(user.displayName)}
                              size="sm"
                              imageClassName="object-cover"
                              fallbackClassName={cn(
                                userPalette.bg,
                                userPalette.text,
                                'font-semibold'
                              )}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[12px] font-bold text-foreground">
                                {user.displayName}
                              </p>
                              <p className="truncate text-[10.5px] font-medium text-muted-foreground">
                                @{user.username}
                              </p>
                            </div>
                            <span
                              className={cn(
                                'flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border',
                                isSelected
                                  ? 'border-vivid-blue bg-vivid-blue text-white'
                                  : 'border-border bg-background text-transparent'
                              )}
                            >
                              <Check className="size-3" />
                            </span>
                          </Button>
                        );
                      })
                    )}
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    variant="brand"
                    loading={addParticipants.isPending}
                    loadingText={addMembersLabel}
                    onClick={handleAddMembers}
                    disabled={selectedIds.length === 0}
                    className="mt-2 w-full rounded-lg"
                  >
                    <UserPlus className="size-3.5" />
                    {addMembersLabel}
                  </Button>
                </div>
              )}

              <div className="space-y-0.5">
                {conversation.participants.map((participant) => {
                  const participantPalette = getAvatarPalette(
                    participant.username || participant.displayName
                  );
                  const RoleIcon = roleIcon(participant.role);
                  const isSelf = participant.id === currentUserId;
                  const canRemove =
                    canManage &&
                    !isSelf &&
                    participant.role !== 'owner';

                  return (
                    <div
                      key={participant.id}
                      className="flex items-center gap-2.5 rounded-xl px-1.5 py-2"
                    >
                      <UserAvatar
                        src={participant.avatarUrl}
                        alt={participant.displayName}
                        fallback={getInitials(participant.displayName)}
                        size="md"
                        imageClassName="object-cover"
                        fallbackClassName={cn(
                          participantPalette.bg,
                          participantPalette.text,
                          'font-semibold'
                        )}
                      />

                      <div className="min-w-0 flex-1">
                        <div className="flex min-w-0 items-center gap-1">
                          <p className="truncate text-[12.5px] font-bold text-foreground">
                            {participant.displayName}
                          </p>
                          {isSelf && (
                            <span className="text-[10px] font-bold text-vivid-blue">
                              {t('group.you')}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-[10.5px] font-medium text-muted-foreground">
                          {RoleIcon && <RoleIcon className="h-3 w-3" />}
                          <span>{roleLabel(participant.role, t)}</span>
                        </div>
                      </div>

                      {canRemove && (
                        <IconButton
                          label={t('group.removeMemberAria', {
                            name: participant.displayName,
                          })}
                          icon={UserMinus}
                          iconClassName="size-3.5"
                          size="icon-xs"
                          onClick={() => setMemberToRemove(participant)}
                          className="h-7 w-7 text-muted-foreground hover:bg-vivid-red/10 hover:text-vivid-red"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="p-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setLeaveOpen(true)}
                className="w-full rounded-xl border-vivid-red/30 text-vivid-red hover:bg-vivid-red/10 hover:text-vivid-red"
              >
                <UsersRound className="h-4 w-4" />
                {t('group.leave')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={!!memberToRemove}
        onOpenChange={(next) => {
          if (!next) setMemberToRemove(null);
        }}
        title={t('group.removeConfirmTitle')}
        description={
          memberToRemove
            ? t('group.removeConfirmDescription', {
                name: memberToRemove.displayName,
              })
            : undefined
        }
        confirmLabel={t('group.removeConfirmLabel')}
        destructive
        isConfirming={removeParticipant.isPending}
        onConfirm={handleRemoveMember}
      />

      <ConfirmDialog
        open={leaveOpen}
        onOpenChange={setLeaveOpen}
        title={t('group.leaveConfirmTitle')}
        description={t('group.leaveConfirmDescription')}
        confirmLabel={t('group.leaveConfirmLabel')}
        destructive
        isConfirming={leaveGroup.isPending}
        onConfirm={handleLeave}
      />
    </>
  );
}
