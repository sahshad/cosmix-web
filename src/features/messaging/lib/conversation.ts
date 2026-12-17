import type { useTranslations } from 'next-intl';
import type { Conversation, MessagingUser } from '../types';

export type MessagingTranslator = ReturnType<typeof useTranslations<'messaging'>>;

export function isGroupConversation(conversation: Conversation): boolean {
  return conversation.type === 'group';
}

export function getConversationPartner(
  conversation: Conversation,
  currentUserId?: string
): MessagingUser | undefined {
  if (isGroupConversation(conversation) || !conversation.participants.length) {
    return undefined;
  }

  if (currentUserId) {
    return (
      conversation.participants.find((participant) => participant.id !== currentUserId) ??
      conversation.participants[0]
    );
  }

  return conversation.participants[0];
}

export function getConversationTitle(
  conversation: Conversation,
  currentUserId: string | undefined,
  t: MessagingTranslator
): string {
  if (isGroupConversation(conversation)) {
    return conversation.name?.trim() || t('conversation.groupChat');
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return (
    partner?.displayName ||
    partner?.username ||
    t('conversation.fallbackTitle')
  );
}

export function getConversationAvatarUrl(
  conversation: Conversation,
  currentUserId?: string
): string | undefined {
  if (isGroupConversation(conversation)) {
    return conversation.avatarUrl || undefined;
  }

  return getConversationPartner(conversation, currentUserId)?.avatarUrl || undefined;
}

export function getConversationAvatarSeed(
  conversation: Conversation,
  currentUserId: string | undefined,
  t: MessagingTranslator
): string {
  if (isGroupConversation(conversation)) {
    return (
      conversation.name?.trim() ||
      getConversationTitle(conversation, currentUserId, t)
    );
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return (
    partner?.username ||
    partner?.displayName ||
    t('conversation.fallbackTitle')
  );
}

export function getConversationPreview(
  conversation: Conversation,
  currentUserId: string | undefined,
  t: MessagingTranslator
): string {
  const lastMessage = conversation.lastMessage;
  if (!lastMessage) return t('conversation.noMessagesYet');

  if (isGroupConversation(conversation)) {
    const sender = lastMessage.sender;
    const senderName =
      lastMessage.senderId === currentUserId
        ? t('conversation.you')
        : sender?.displayName ||
          sender?.username ||
          t('conversation.someone');

    return t('conversation.senderPrefix', {
      sender: senderName,
      content: lastMessage.content,
    });
  }

  return lastMessage.senderId === currentUserId
    ? t('conversation.youPrefix', { content: lastMessage.content })
    : lastMessage.content;
}

export function getConversationSubtitle(
  conversation: Conversation,
  currentUserId: string | undefined,
  t: MessagingTranslator
): string {
  if (isGroupConversation(conversation)) {
    const count = conversation.participants.length;
    return t('conversation.memberCount', { count });
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return partner?.username ? `@${partner.username}` : '';
}

export function getConversationMemberCount(conversation: Conversation): number {
  return conversation.participants.length;
}

export function canManageGroup(conversation: Conversation): boolean {
  return (
    isGroupConversation(conversation) &&
    (conversation.currentUserRole === 'owner' ||
      conversation.currentUserRole === 'admin')
  );
}

export function isGroupOwner(conversation: Conversation): boolean {
  return isGroupConversation(conversation) && conversation.currentUserRole === 'owner';
}
