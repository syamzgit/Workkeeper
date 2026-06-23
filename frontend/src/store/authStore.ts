/**
 * authStore.ts
 * ─────────────────────────────────────────────────────────────────
 * Zustand store for authentication state.
 *
 * What changed from the original:
 *  ✓ Uses authService instead of comparing plain-text passwords
 *  ✓ Persists the user object in sessionStorage (survives refresh,
 *    wiped when the browser tab/window closes)
 *  ✓ Rehydrates user on first load (no forced re-login on F5)
 *  ✓ No password field anywhere in state
 * ─────────────────────────────────────────────────────────────────
 */

import { create } from "zustand";
import { User, AuthState } from "@/types";
import { authService } from "@/services/authService";
import { persistUser, getPersistedUser, clearTokens } from "@/lib/tokenManager";

interface AuthStore extends AuthState {
  setUser: (user: User | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Call once on app mount to rehydrate auth state from sessionStorage */
  rehydrate: () => void;
}

// Try to restore the user from sessionStorage on module load
const _stored = getPersistedUser<User>();

export const useAuthStore = create<AuthStore>((set) => ({
  user: _stored ?? null,
  isAuthenticated: Boolean(_stored),
  loading: false,
  error: null,

  setUser: (user) => {
    if (user) persistUser(user);
    set({ user, isAuthenticated: Boolean(user) });
  },

  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),

  login: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const user = await authService.login(email, password);
      persistUser(user);
      set({ user, isAuthenticated: true, loading: false });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Login failed. Please try again.";
      set({ error: message, loading: false });
      throw err;
    }
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false, error: null });
  },

  rehydrate: () => {
    const user = getPersistedUser<User>();
    if (user) {
      set({ user, isAuthenticated: true });
    } else {
      clearTokens();
      set({ user: null, isAuthenticated: false });
    }
  },
}));
