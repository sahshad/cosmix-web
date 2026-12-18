import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { userService } from "../api/user.service";
import { UpdateProfileRequest } from "../types";

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProfileRequest) => userService.updateProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["user", "username"] });
    },
  });
}

export function useUserByUsername(username?: string) {
  return useQuery({
    queryKey: ["user", "username", username],
    queryFn: () => userService.getByUsername(username as string),
    select: (data) => data.user,
    enabled: !!username,
    retry: false,
  });
}

export function useFollowers(userId?: string) {
  return useQuery({
    queryKey: ["followers", userId],
    queryFn: () => userService.getFollowers(userId as string),
    select: (data) => data.users,
    enabled: !!userId,
  });
}

export function useFollowing(userId?: string) {
  return useQuery({
    queryKey: ["following", userId],
    queryFn: () => userService.getFollowing(userId as string),
    select: (data) => data.users,
    enabled: !!userId,
  });
}

export function useToggleFollow() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, isFollowing }: { userId: string; isFollowing: boolean }) => {
      if (isFollowing) {
        await userService.unfollowUser(userId);
      } else {
        await userService.followUser(userId);
      }
      return { userId, isFollowing: !isFollowing };
    },
    onMutate: async ({ userId, isFollowing }) => {
      await queryClient.cancelQueries({ queryKey: ["user", "username"] });
      await queryClient.cancelQueries({ queryKey: ["followers", userId] });
      await queryClient.cancelQueries({ queryKey: ["following", userId] });

      const previousUserQueries = queryClient.getQueriesData({ queryKey: ["user", "username"] });

      previousUserQueries.forEach(([key, data]) => {
        const userData = data as { user?: { id: string; isFollowing: boolean; followersCount: number } } | undefined;
        if (userData?.user?.id === userId) {
          queryClient.setQueryData(key, (old: unknown) => {
            const oldUserData = old as { user?: { id: string; isFollowing: boolean; followersCount: number } } | undefined;
            if (!oldUserData?.user) return old;
            return {
              ...(old as object),
              user: {
                ...oldUserData.user,
                isFollowing: !isFollowing,
                followersCount: isFollowing ? oldUserData.user.followersCount - 1 : oldUserData.user.followersCount + 1,
              },
            };
          });
        }
      });

      return { previousUserQueries };
    },
    onSuccess: ({ userId }) => {
      queryClient.invalidateQueries({ queryKey: ["me"] });
      queryClient.invalidateQueries({ queryKey: ["followers", userId] });
      queryClient.invalidateQueries({ queryKey: ["following", userId] });
    },
    onError: (_err, _vars, context) => {
      if (context?.previousUserQueries) {
        context.previousUserQueries.forEach(([key, data]) => {
          queryClient.setQueryData(key, data);
        });
      }
    },
  });
}
