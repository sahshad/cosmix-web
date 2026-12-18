'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { deleteFromCloudinary, uploadToCloudinary } from '@/actions/upload';

interface UseAvatarUploadOptions {
  onError?: (message?: string) => void;
}

export function useAvatarUpload({ onError }: UseAvatarUploadOptions = {}) {
  const [avatarUrl, setAvatarUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const pendingPublicIdRef = useRef<string | null>(null);

  const discardPending = useCallback(() => {
    const publicId = pendingPublicIdRef.current;
    if (!publicId) return;

    pendingPublicIdRef.current = null;
    deleteFromCloudinary(publicId).catch(() => {});
  }, []);

  const reset = useCallback(
    (url = '') => {
      discardPending();
      setAvatarUrl(url);
    },
    [discardPending]
  );

  useEffect(() => {
    return () => {
      const publicId = pendingPublicIdRef.current;
      if (!publicId) return;
      pendingPublicIdRef.current = null;
      deleteFromCloudinary(publicId).catch(() => {});
    };
  }, []);

  const commit = useCallback(() => {
    pendingPublicIdRef.current = null;
  }, []);

  const handleFile = useCallback(
    async (file: File) => {
      discardPending();
      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', 'avatars');

        const result = await uploadToCloudinary(formData);

        if (!result.success) {
          onError?.(result.error);
          return;
        }

        pendingPublicIdRef.current = result.data.publicId;
        setAvatarUrl(result.data.url);
      } catch {
        onError?.();
      } finally {
        setIsUploading(false);
      }
    },
    [discardPending, onError]
  );

  return {
    avatarUrl,
    isUploading,
    handleFile,
    reset,
    commit,
  };
}
