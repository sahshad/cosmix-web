import type { Pagination } from './common';

export interface Notification {
  id: string;
  type: string;
  title: string;
  body: string;
  isRead: boolean;
  createdAt: string;
  actorId?: string;
  entityId?: string;
}

export interface GetNotificationsResponse {
  notifications: Notification[];
  unreadCount: number;
  pagination: Pagination;
}

export interface MarkAsReadResponse {
  message: string;
}

export interface MarkAllAsReadResponse {
  message: string;
  count: number;
}