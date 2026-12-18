import { isAxiosError } from 'axios';
import { getApiErrorStatus } from '@/lib/error';
import { authService } from '../api/auth.service';
import { useAuthStore } from '../store';

const BASE_COOLDOWN_MS = 15_000;
const MAX_COOLDOWN_MS = 5 * 60_000;

export type AuthRefreshErrorKind = 'invalid' | 'unavailable';

export class AuthRefreshError extends Error {
  readonly kind: AuthRefreshErrorKind;
  readonly status?: number;
  readonly retryAfterMs?: number;

  constructor(
    kind: AuthRefreshErrorKind,
    options: { status?: number; retryAfterMs?: number } = {}
  ) {
    super(kind);
    this.name = 'AuthRefreshError';
    this.kind = kind;
    this.status = options.status;
    this.retryAfterMs = options.retryAfterMs;
  }
}

let refreshInFlight: Promise<string> | null = null;
let refreshCooldownUntil = 0;
let temporaryFailureCount = 0;
let loginRedirectInFlight = false;

function parseRetryAfterMs(error: unknown): number | undefined {
  if (!isAxiosError(error)) return undefined;

  const headers = error.response?.headers;
  const value =
    (headers as { get?: (name: string) => unknown } | undefined)?.get?.('retry-after') ??
    (headers as Record<string, unknown> | undefined)?.['retry-after'];

  if (typeof value === 'number' && Number.isFinite(value)) {
    return Math.max(1_000, value * 1_000);
  }

  if (typeof value === 'string') {
    const trimmed = value.trim();
    const seconds = Number(trimmed);
    if (Number.isFinite(seconds)) {
      return Math.max(1_000, seconds * 1_000);
    }

    const retryAt = Date.parse(trimmed);
    if (!Number.isNaN(retryAt)) {
      return Math.max(1_000, retryAt - Date.now());
    }
  }

  return undefined;
}

function getCooldownMs(error: unknown): number {
  const retryAfterMs = parseRetryAfterMs(error);
  if (retryAfterMs !== undefined) {
    return Math.min(retryAfterMs, MAX_COOLDOWN_MS);
  }

  temporaryFailureCount += 1;
  return Math.min(
    BASE_COOLDOWN_MS * 2 ** (temporaryFailureCount - 1),
    MAX_COOLDOWN_MS
  );
}

export function isAuthRefreshError(error: unknown): error is AuthRefreshError {
  return error instanceof AuthRefreshError;
}

export function resetAuthRefreshState(): void {
  refreshCooldownUntil = 0;
  temporaryFailureCount = 0;
  loginRedirectInFlight = false;
}

export function handleInvalidSession(): void {
  useAuthStore.getState().logout();

  if (typeof window === 'undefined') return;
  if (window.location.pathname === '/login') return;
  if (loginRedirectInFlight) return;

  loginRedirectInFlight = true;
  window.location.replace('/login?reauth=1');
}

export async function refreshAccessToken(): Promise<string> {
  if (refreshInFlight) return refreshInFlight;

  const now = Date.now();
  if (now < refreshCooldownUntil) {
    throw new AuthRefreshError('unavailable', {
      retryAfterMs: refreshCooldownUntil - now,
    });
  }

  refreshInFlight = (async () => {
    try {
      const { accessToken } = await authService.refresh();
      useAuthStore.getState().setToken(accessToken);
      refreshCooldownUntil = 0;
      temporaryFailureCount = 0;
      return accessToken;
    } catch (error) {
      const status = getApiErrorStatus(error);

      if (status === 401 || status === 403) {
        refreshCooldownUntil = 0;
        temporaryFailureCount = 0;
        throw new AuthRefreshError('invalid', { status });
      }

      const cooldownMs = getCooldownMs(error);
      refreshCooldownUntil = Date.now() + cooldownMs;

      throw new AuthRefreshError('unavailable', {
        status,
        retryAfterMs: cooldownMs,
      });
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}
