'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { getApiErrorStatus } from '@/lib/error';
import '@/lib/api.interceptor';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        const status = getApiErrorStatus(error);
        if (status === 401 || status === 403 || status === 429) return false;
        if (error instanceof Error && error.name === 'AuthRefreshError') return false;
        return failureCount < 1;
      },
      refetchOnWindowFocus: false,
    },
  },
});

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={true} disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </ThemeProvider>
  );
}
