import { http } from "@/lib/httpClient";
import {
  setAccessToken,
  setRefreshToken,
  clearTokens,
} from "@/lib/tokenManager";
import { User } from "@/types";

// Shape returned by the .NET /auth/login endpoint
interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export const authService = {
  login: async (email: string, password: string): Promise<User> => {
    const { data } = await http.post<LoginResponse>("/auth/login", {
      email,
      password,
    });
    setAccessToken(data.accessToken);
    setRefreshToken(data.refreshToken);
    return data.user;
  },

  logout: async (): Promise<void> => {
    try {
      await http.post("/auth/logout");
    } catch {
      // Ignore server errors on logout — always clear local state
    }
    clearTokens();
  },

  me: async (): Promise<User | null> => {
    try {
      const { data } = await http.get<User>("/auth/me");
      return data;
    } catch {
      return null;
    }
  },

  // Starts the forgot-password flow. The API always responds the same way whether or
  // not the email exists, so callers should show a generic confirmation message.
  requestPasswordReset: async (email: string): Promise<void> => {
    await http.post("/auth/forgot-password", { email });
  },

  // Completes a reset with the token delivered by email.
  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    await http.post("/auth/reset-password", { token, newPassword });
  },

  // Changes the password for the currently authenticated user.
  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<void> => {
    await http.post("/auth/change-password", { currentPassword, newPassword });
  },
};
