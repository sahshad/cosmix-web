'use client';

import { MessageCircle, Sparkles } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';

interface EmptyThreadProps {
  onNewConversation: () => void;
}

export function EmptyThread({ onNewConversation }: EmptyThreadProps) {
  const t = useTranslations('messaging');

  return (
    <div className="relative flex h-full flex-col items-center justify-center gap-4 overflow-hidden rounded-md border border-dashed border-border bg-card/50 px-8 text-center">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-vivid-blue/8 blur-3xl" />
        <div className="absolute -bottom-24 -left-16 h-56 w-56 rounded-full bg-vivid-green/8 blur-3xl" />
      </div>

      <div className="relative flex h-16 w-16 items-center justify-center rounded-3xl bg-linear-to-br from-vivid-blue to-vivid-blue-dark text-white shadow-xl shadow-vivid-blue/20">
        <MessageCircle className="h-7 w-7" />
        <Sparkles className="absolute -right-1 -top-1 h-4 w-4 text-vivid-yellow" />
      </div>

      <div className="relative max-w-sm">
        <h2 className="text-base font-black tracking-tight text-foreground">
          {t('emptyThread.title')}
        </h2>
        <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-muted-foreground">
          {t('emptyThread.description')}
        </p>
      </div>

      <Button
        type="button"
        onClick={onNewConversation}
        className="relative rounded-full bg-vivid-blue px-5 text-white shadow-md shadow-vivid-blue/20 hover:bg-vivid-blue/90"
      >
        <MessageCircle className="h-4 w-4" />
        {t('emptyThread.newMessage')}
      </Button>
    </div>
  );
}
