import { create } from "zustand";
import { devtools } from "zustand/middleware";

type AuthState = {
  isAuthenticated: boolean;
  token: string | null;
  isLoading: boolean;
  setToken: (token: string) => void;
  setIsAuthenticated: (v: boolean) => void;
  setLoading: (v: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  devtools(
    (set) => ({
      isAuthenticated: false,
      token: null,
      isLoading: false,
      setToken: (token) => set({ token }),
      setIsAuthenticated: (v: boolean) => set({ isAuthenticated: v }),
      setLoading: (v: boolean) => set({ isLoading: v }),

      logout: () =>
        set({
          token: null,
          isAuthenticated: false,
        }),
    }),
    {
      name: "auth-store",
    }
  )
);
