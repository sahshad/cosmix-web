import {
  Home,
  Compass,
  MessageCircle,
  Users,
  ShieldCheck,
  List,
  Bookmark,
  TrendingUp,
  User,
  Settings,
} from 'lucide-react';

// ─── Brand ────────────────────────────────────────────────────────────────────
export const BRAND_COLOR = 'var(--brand-primary)';
export const BRAND_COLOR_GREEN = '#11a657';
export const BRAND_COLOR_RED = '#f84b4b';
export const BRAND_COLOR_YELLOW = '#f8b301';
export const BRAND_COLOR_PURPLE = '#8b5cf6';

// ─── Navigation ───────────────────────────────────────────────────────────────
export type NavLabelKey =
  | 'home'
  | 'explore'
  | 'messages'
  | 'communities'
  | 'verified'
  | 'lists'
  | 'bookmarks'
  | 'trending'
  | 'following'
  | 'profile'
  | 'settings';

export interface NavItem {
  labelKey: NavLabelKey;
  icon: React.ElementType;
  href: string;
  matchAll?: string[];
  badge?: number;
}

export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'home', icon: Home, href: '/', matchAll: ['/', '/dashboard'] },
  { labelKey: 'explore', icon: Compass, href: '/explore' },
  // { labelKey: 'notifications', icon: Bell, href: '/notifications', badge: 3 },
  { labelKey: 'messages', icon: MessageCircle, href: '/messages' },
  { labelKey: 'communities', icon: Users, href: '/communities' },
  { labelKey: 'verified', icon: ShieldCheck, href: '/verified' },
  { labelKey: 'lists', icon: List, href: '/lists' },
  { labelKey: 'bookmarks', icon: Bookmark, href: '/bookmarks' },
  { labelKey: 'trending', icon: TrendingUp, href: '/trending' },
  { labelKey: 'following', icon: Users, href: '/following' },
  { labelKey: 'profile', icon: User, href: '/profile' },
  { labelKey: 'settings', icon: Settings, href: '/settings' },
];

// ─── React Query Keys ─────────────────────────────────────────────────────────
export const QUERY_KEYS = {
  feed: 'feed',
  me: 'me',
  profile: (userId: string) => ['profile', userId],
  post: (postId: string | number) => ['post', postId],
} as const;
