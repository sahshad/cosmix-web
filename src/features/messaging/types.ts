export type ConversationType = 'direct' | 'group';
export type ConversationRole = 'owner' | 'admin' | 'member';

export interface MessagingUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string;
  isVerified: boolean;
  role?: ConversationRole;
  joinedAt?: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  sender: MessagingUser;
  readCount?: number;
}

export interface Conversation {
  id: string;
  type: ConversationType;
  createdAt: string;
  updatedAt: string;
  participants: MessagingUser[];
  lastMessage?: ChatMessage;
  unreadCount: number;
  name?: string;
  avatarUrl?: string;
  createdBy?: string;
  currentUserRole?: ConversationRole;
}

export interface CreateGroupConversationInput {
  name: string;
  participantIds: string[];
  avatarUrl?: string;
}

export interface UpdateGroupConversationInput {
  name?: string;
  avatarUrl?: string;
}

export interface MessagingPagination {
  page: number;
  limit: number;
  totalPages: number;
  totalCount: number;
}

export interface ConversationListResponse {
  conversations: Conversation[];
  pagination: MessagingPagination;
}

export interface ConversationResponse {
  conversation: Conversation;
}

export interface RemoveGroupParticipantResponse {
  success: boolean;
}

export interface MessageListResponse {
  messages: ChatMessage[];
  pagination: MessagingPagination;
}

export interface MessageResponse {
  message: ChatMessage;
}

export interface MarkConversationReadResponse {
  success: boolean;
}

export interface UnreadCountResponse {
  count: number;
}
