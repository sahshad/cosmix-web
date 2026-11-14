import { http } from '@/lib/http';
import type {
  ConversationListResponse,
  ConversationResponse,
  CreateGroupConversationInput,
  MarkConversationReadResponse,
  MessageListResponse,
  MessageResponse,
  RemoveGroupParticipantResponse,
  UnreadCountResponse,
  UpdateGroupConversationInput,
} from '../types';

export const messagingService = {
  getConversations: (page = 1, limit = 20) =>
    http.get<ConversationListResponse>(`/conversations?page=${page}&limit=${limit}`),

  getConversation: (conversationId: string) =>
    http.get<ConversationResponse>(`/conversations/${conversationId}`),

  getMessages: (conversationId: string, page = 1, limit = 30) =>
    http.get<MessageListResponse>(
      `/conversations/${conversationId}/messages?page=${page}&limit=${limit}`
    ),

  sendMessage: (conversationId: string, content: string) =>
    http.post<MessageResponse>(`/conversations/${conversationId}/messages`, {
      content,
    }),

  markConversationRead: (conversationId: string) =>
    http.patch<MarkConversationReadResponse>(`/conversations/${conversationId}/read`),

  getUnreadCount: () => http.get<UnreadCountResponse>('/conversations/unread-count'),

  createDirectConversation: (participantId: string) =>
    http.post<ConversationResponse>('/conversations/direct', { participantId }),

  createGroupConversation: (input: CreateGroupConversationInput) =>
    http.post<ConversationResponse>('/conversations/group', input),

  updateGroupConversation: (
    conversationId: string,
    input: UpdateGroupConversationInput
  ) =>
    http.patch<ConversationResponse>(`/conversations/${conversationId}`, input),

  addGroupParticipants: (conversationId: string, participantIds: string[]) =>
    http.post<ConversationResponse>(
      `/conversations/${conversationId}/participants`,
      { participantIds }
    ),

  removeGroupParticipant: (conversationId: string, participantId: string) =>
    http.delete<RemoveGroupParticipantResponse>(
      `/conversations/${conversationId}/participants/${participantId}`
    ),

  leaveGroupConversation: (conversationId: string) =>
    http.post<RemoveGroupParticipantResponse>(
      `/conversations/${conversationId}/leave`
    ),
};
