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
}

export const NAV_ITEMS: NavItem[] = [
  { labelKey: 'home', icon: Home, href: '/' },
  { labelKey: 'explore', icon: Compass, href: '/explore' },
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
