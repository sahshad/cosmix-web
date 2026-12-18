'use client';

import { useEffect, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import {
  handleInvalidSession,
  isAuthRefreshError,
  refreshAccessToken,
} from '@/features/auth/lib/token-refresh';
import { useAuthStore } from '@/features/auth/store';
import { MESSAGING_QUERY_KEYS } from '@/features/messaging/lib/query-keys';
import { getRealtimeSocket } from '../lib/realtime-socket';
import type {
  RealtimeChatMessageMessage,
  RealtimeMessage,
  RealtimeNotification,
  RealtimeNotificationMessage,
} from '../types';

interface UseRealtimeEventsOptions {
  onNotification?: (notification: RealtimeNotification) => void;
}

const NOTIFICATIONS_QUERY_KEY = ['notifications'];

function isNotificationMessage(
  message: RealtimeMessage
): message is RealtimeNotificationMessage {
  return (
    message.type === 'notification' &&
    typeof message.data === 'object' &&
    message.data !== null
  );
}

function isChatMessage(message: RealtimeMessage): message is RealtimeChatMessageMessage {
  return (
    message.type === 'chat.message' &&
    typeof message.data === 'object' &&
    message.data !== null
  );
}

export function useRealtimeEvents({
  onNotification,
}: UseRealtimeEventsOptions = {}): void {
  const token = useAuthStore((state) => state.token);
  const queryClient = useQueryClient();
  const onNotificationRef = useRef(onNotification);

  useEffect(() => {
    onNotificationRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    const socket = getRealtimeSocket();

    socket.setTokenRefreshHandler(async () => {
      try {
        return await refreshAccessToken();
      } catch (error) {
        if (isAuthRefreshError(error) && error.kind === 'invalid') {
          handleInvalidSession();
        }
        return null;
      }
    });

    if (!token) {
      socket.disconnect();
      return;
    }

    const unsubscribe = socket.subscribe((message) => {
      if (isNotificationMessage(message)) {
        const notification = message.data;

        queryClient.setQueryData<{ count: number }>(
          [...NOTIFICATIONS_QUERY_KEY, 'unread-count'],
          (current) => (current ? { count: current.count + 1 } : current)
        );

        void queryClient.invalidateQueries({ queryKey: NOTIFICATIONS_QUERY_KEY });

        onNotificationRef.current?.(notification);
        return;
      }

      if (isChatMessage(message)) {
        const { conversationId } = message.data;

        void queryClient.invalidateQueries({
          queryKey: MESSAGING_QUERY_KEYS.messages(conversationId),
        });
        void queryClient.invalidateQueries({
          queryKey: MESSAGING_QUERY_KEYS.conversations,
        });
      }
    });

    socket.connect(token);

    return () => {
      unsubscribe();
      socket.disconnect();
    };
  }, [token, queryClient]);
}
