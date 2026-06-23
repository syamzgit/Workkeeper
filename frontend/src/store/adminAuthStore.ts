import { create } from "zustand";

interface AdminAuthStore {
  adminToken: string | null;
  isAdminAuthenticated: boolean;
  loading: boolean;
  error: string | null;

  setAdminToken: (token: string | null) => void;
  setIsAdminAuthenticated: (authenticated: boolean) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  authenticateAdmin: (password: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
  clearError: () => void;
}

// Simple mock admin authentication - no API, no localStorage
const ADMIN_PASSWORD = "admin123";

export const useAdminAuthStore = create<AdminAuthStore>((set) => ({
  adminToken: null,
  isAdminAuthenticated: false,
  loading: false,
  error: null,

  setAdminToken: (token: string | null) => set({ adminToken: token }),

  setIsAdminAuthenticated: (authenticated: boolean) =>
    set({ isAdminAuthenticated: authenticated }),

  setLoading: (loading: boolean) => set({ loading }),
  setError: (error: string | null) => set({ error }),

  authenticateAdmin: async (password: string) => {
    set({ loading: true, error: null });

    // Simulate small delay
    await new Promise((resolve) => setTimeout(resolve, 300));

    if (password === ADMIN_PASSWORD) {
      set({
        adminToken: "mock-admin-token",
        isAdminAuthenticated: true,
        loading: false,
      });
    } else {
      const errorMsg = "Invalid admin password";
      set({
        error: errorMsg,
        loading: false,
      });
      throw new Error(errorMsg);
    }
  },

  logoutAdmin: async () => {
    set({
      adminToken: null,
      isAdminAuthenticated: false,
      loading: false,
      error: null,
    });
  },

  clearError: () => set({ error: null }),
}));
