import { ApiError, ApiErrorResponse } from '@/types';
import { AxiosError } from 'axios';

export function getApiErrorStatus(error: unknown): number | undefined {
  if (error instanceof AxiosError) {
    return error.response?.status;
  }

  if (error && typeof error === 'object' && 'status' in error) {
    const status = (error as { status?: unknown }).status;
    if (typeof status === 'number') return status;
  }

  return undefined;
}

export function extractApiError(
  error: unknown,
): ApiError {

  if (error instanceof AxiosError) {

    const data = error.response?.data as ApiErrorResponse;

    if (data?.message) {
      return data;
    }

    return {
      message: error.message || 'Request failed',
    };
  }

  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  return {
    message: 'Unexpected error',
  };
}