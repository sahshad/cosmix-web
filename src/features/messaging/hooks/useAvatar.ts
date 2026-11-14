'use client';

import { useMemo } from 'react';
import { getAvatarPalette, getInitials } from '@/lib/utils';
import {
  getConversationAvatarSeed,
  getConversationAvatarUrl,
  getConversationTitle,
  isGroupConversation,
} from '../lib/conversation';
import type { Conversation } from '../types';

export interface ConversationAvatar {
  src?: string;
  alt: string;
  fallback: string;
  palette: ReturnType<typeof getAvatarPalette>;
  isGroup: boolean;
}

export function useAvatar(
  conversation?: Conversation | null,
  currentUserId?: string
): ConversationAvatar {
  return useMemo(() => {
    if (!conversation) {
      return {
        src: undefined,
        alt: 'Conversation',
        fallback: '?',
        palette: getAvatarPalette(),
        isGroup: false,
      };
    }

    const title = getConversationTitle(conversation, currentUserId);
    const isGroup = isGroupConversation(conversation);

    return {
      src: getConversationAvatarUrl(conversation, currentUserId),
      alt: title,
      fallback: getInitials(title),
      palette: getAvatarPalette(getConversationAvatarSeed(conversation, currentUserId)),
      isGroup,
    };
  }, [conversation, currentUserId]);
}
