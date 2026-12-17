'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

interface FollowButtonProps {
  isFollowing?: boolean;
  onToggle?: (following: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export default function FollowButton({
  isFollowing: initialFollowing = false,
  onToggle,
  disabled,
  className,
}: FollowButtonProps) {
  const t = useTranslations('common');
  const [isFollowing, setIsFollowing] = useState(initialFollowing);

  // Keeps the button in sync when isFollowing arrives asynchronously (e.g. after a profile fetch).
  useEffect(() => {
    setIsFollowing(initialFollowing);
  }, [initialFollowing]);

  const handleClick = () => {
    const next = !isFollowing;
    setIsFollowing(next);
    onToggle?.(next);
  };

  return (
    <Button
      type="button"
      size="sm"
      variant={isFollowing ? 'secondary' : 'brand'}
      aria-pressed={isFollowing}
      onClick={handleClick}
      disabled={disabled}
      className={cn(
        "h-8 rounded-full px-4 text-[11px] font-extrabold uppercase tracking-wider shadow-md transition-all",
        isFollowing && "border border-border",
        className
      )}
    >
      {isFollowing ? t('actions.following') : t('actions.follow')}
    </Button>
  );
}
