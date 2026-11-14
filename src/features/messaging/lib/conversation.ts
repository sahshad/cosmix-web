import type { Conversation, MessagingUser } from '../types';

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
  currentUserId?: string
): string {
  if (isGroupConversation(conversation)) {
    return conversation.name?.trim() || 'Group chat';
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return partner?.displayName || partner?.username || 'Conversation';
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
  currentUserId?: string
): string {
  if (isGroupConversation(conversation)) {
    return conversation.name?.trim() || getConversationTitle(conversation, currentUserId);
  }

  const partner = getConversationPartner(conversation, currentUserId);
  return partner?.username || partner?.displayName || 'Conversation';
}

export function getConversationPreview(
  conversation: Conversation,
  currentUserId?: string
): string {
  const lastMessage = conversation.lastMessage;
  if (!lastMessage) return 'No messages yet';

  if (isGroupConversation(conversation)) {
    const sender = lastMessage.sender;
    const senderName =
      lastMessage.senderId === currentUserId
        ? 'You'
        : sender?.displayName || sender?.username || 'Someone';

    return `${senderName}: ${lastMessage.content}`;
  }

  return lastMessage.senderId === currentUserId
    ? `You: ${lastMessage.content}`
    : lastMessage.content;
}

export function getConversationSubtitle(
  conversation: Conversation,
  currentUserId?: string
): string {
  if (isGroupConversation(conversation)) {
    const count = conversation.participants.length;
    return `${count} member${count === 1 ? '' : 's'}`;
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
