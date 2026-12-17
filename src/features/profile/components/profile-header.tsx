'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { useRouter } from '@/i18n/navigation';
import {
  Calendar,
  MapPin,
  Link as LinkIcon,
  CheckCircle2,
  MessageCircle,
  Pencil,
} from 'lucide-react';
import { UserAvatar } from '@/components/shared';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import FollowButton from '@/components/shared/follow-button';
import { useCreateDirectConversation } from '@/features/messaging/hooks/useMessaging';
import { useMessagingStore } from '@/features/messaging/store';
import { EditProfileDialog } from './edit-profile-dialog';
import { cn, formatCount, getAvatarPalette, getInitials } from '@/lib/utils';

export interface ProfileData {
  id: string;
  displayName: string;
  username: string;
  avatarUrl: string;
  coverImageUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  createdAt?: string;
  followers: number;
  following: number;
  isMe: boolean;
  isVerified: boolean;
}

function formatJoinDate(dateString: string | undefined, locale: string): string | undefined {
  if (!dateString) return undefined;
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return undefined;
  return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(date);
}

interface ProfileHeaderProps {
  profile: ProfileData;
  isFollowing?: boolean;
  isFollowPending?: boolean;
  onToggleFollow?: (following: boolean) => void;
}

export function ProfileHeader({
  profile,
  isFollowing,
  isFollowPending,
  onToggleFollow,
}: ProfileHeaderProps) {
  const [editOpen, setEditOpen] = useState(false);
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations('profile');
  const messagingT = useTranslations('messaging');
  const createConversation = useCreateDirectConversation();
  const joinDateValue = formatJoinDate(profile.createdAt, locale);
  const joinDate = joinDateValue ? t('header.joined', { date: joinDateValue }) : undefined;
  const authorPalette = getAvatarPalette(profile?.username || profile?.displayName);

  const handleMessage = () => {
    createConversation.mutate(profile.id, {
      onSuccess: ({ conversation }) => {
        if (!conversation) return;
        useMessagingStore.getState().setPendingConversation(conversation);
        router.push('/messages');
      },
      onError: () => toast.error(messagingT('toasts.startConversationFailed')),
    });
  };

  return (
    <Card className="max-w-150 -mx-3 sm:mx-0 border border-border p-0 shadow-[0_12px_45px_rgb(0,0,0,0.04)] rounded-none sm:rounded-md bg-card overflow-hidden">
      {/* Banner */}
      <div className="relative h-44 sm:h-56 bg-secondary overflow-hidden group">
        {profile.coverImageUrl ? (
          <Image
            src={profile.coverImageUrl}
            alt={t('header.bannerAlt')}
            fill
            sizes="(max-width: 1024px) 100vw, 800px"
            priority
            className="object-cover transition-transform duration-1000 group-hover:scale-105 opacity-90 group-hover:opacity-100"
          />
        ) : (
          <div className="w-full h-full bg-linear-to-br from-vivid-blue/20 via-secondary to-vivid-green/10" />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
      </div>

      {/* Profile Meta */}
      <div className="px-4 sm:px-8 relative pb-8">
        <div className="flex justify-between items-end -mt-20 sm:-mt-24 mb-6">
          <div className="relative">
            <UserAvatar
              src={profile.avatarUrl}
              alt={profile.displayName}
              fallback={getInitials(profile.displayName)}
              className="h-28 w-28 sm:h-36 sm:w-36 border-[6px] border-background shadow-2xl overflow-hidden bg-background"
              imageClassName="object-cover"
              fallbackClassName={cn(authorPalette.bg, authorPalette.text, "text-5xl")}
            />
            {/* <div className="absolute bottom-2 right-2 h-5 w-5 bg-vivid-green border-4 border-background rounded-full shadow-[0_0_15px_rgba(17,166,87,0.3)]" /> */}
          </div>
          <div className="flex items-center gap-2 sm:pb-2">
            {!profile.isMe && isFollowing && (
              <Button
                type="button"
                size="sm"
                variant="brand"
                loading={createConversation.isPending}
                loadingText={t('header.message')}
                onClick={handleMessage}
                className="h-8 rounded-full px-4 text-[11px] font-extrabold uppercase tracking-wider"
              >
                <MessageCircle className="size-3.5" />
                {t('header.message')}
              </Button>
            )}

            {profile.isMe ? (
              <Button
                type="button"
                onClick={() => setEditOpen(true)}
                className="h-10 rounded-full border border-border font-extrabold px-4 transition-all shadow-md active:scale-95 text-[11px] uppercase tracking-wider"
              >
                <Pencil className="h-3 w-3" />
                {t('header.editProfile')}
              </Button>
            ) : (
              <FollowButton
                isFollowing={isFollowing}
                onToggle={onToggleFollow}
                disabled={isFollowPending}
              />
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                {profile.displayName}
              </h2>
              {profile.isVerified && (
                <CheckCircle2 className="h-4 w-4 text-vivid-blue fill-vivid-blue/10" />
              )}
            </div>
            <p className="text-muted-foreground font-bold text-sm">@{profile.username}</p>
          </div>

          {profile.bio && (
            <p className="text-[14px] leading-relaxed text-foreground/80 max-w-xl font-medium">
              {profile.bio}
            </p>
          )}

          <div className="flex flex-wrap gap-y-2 gap-x-5">
            {profile.location && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 text-vivid-red" />
                <span className="text-[12px] font-bold">{profile.location}</span>
              </div>
            )}
            {profile.website && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <LinkIcon className="h-3.5 w-3.5 text-vivid-green" />
                <a
                  href={
                    profile.website.startsWith('http')
                      ? profile.website
                      : `https://${profile.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[12px] font-bold hover:underline text-vivid-green"
                >
                  {profile.website}
                </a>
              </div>
            )}
            {joinDate && (
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="h-3.5 w-3.5 text-vivid-yellow" />
                <span className="text-[12px] font-bold">{joinDate}</span>
              </div>
            )}
          </div>

          <div className="flex gap-8 pt-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="group h-auto gap-1.5 px-0 hover:bg-transparent"
            >
              <span className="text-base font-bold text-foreground group-hover:underline">
                {formatCount(profile.following, undefined, locale)}
              </span>
              <span className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider">
                {t('header.following')}
              </span>
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="group h-auto gap-1.5 px-0 hover:bg-transparent"
            >
              <span className="text-base font-bold text-foreground group-hover:underline">
                {formatCount(profile.followers, undefined, locale)}
              </span>
              <span className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider">
                {t('header.followers')}
              </span>
            </Button>
          </div>
        </div>
      </div>

      <EditProfileDialog open={editOpen} onOpenChange={setEditOpen} />
    </Card>
  );
}
