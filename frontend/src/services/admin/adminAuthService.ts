import { APIResponse } from "@/types";

const ADMIN_PASSWORD = "admin123"; // Mock admin password - should be from backend

/**
 * Authenticate admin with password
 * In production, this would be replaced with proper OAuth/JWT mechanism
 */
export async function authenticateAdmin(
  password: string,
): Promise<APIResponse<{ token: string; expiresIn: number }>> {
  try {
    if (password !== ADMIN_PASSWORD) {
      return delay({
        success: false,
        data: null as any,
        error: "Invalid admin password",
      });
    }

    // Generate mock token
    const token = `admin_token_${Date.now()}_${Math.random()}`;
    return delay({
      success: true,
      data: {
        token,
        expiresIn: 3600, // 1 hour
      },
      message: "Admin authenticated successfully",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: null as any,
      error: error.message || "Authentication failed",
    });
  }
}

/**
 * Validate admin token (mock implementation)
 */
export async function validateAdminToken(
  token: string,
): Promise<APIResponse<boolean>> {
  try {
    // In production, verify JWT signature
    const isValid = token.startsWith("admin_token_");
    return delay({
      success: true,
      data: isValid,
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: false,
      error: error.message || "Token validation failed",
    });
  }
}

/**
 * Logout admin (clear token)
 */
export async function logoutAdmin(): Promise<APIResponse<boolean>> {
  try {
    // Token is stored in sessionStorage/localStorage, just clear it on client side
    return delay({
      success: true,
      data: true,
      message: "Admin logged out successfully",
    });
  } catch (error: any) {
    return delay({
      success: false,
      data: false,
      error: error.message || "Logout failed",
    });
  }
}

function delay<T>(result: T, ms = 300): Promise<T> {
  return new Promise((res) => setTimeout(() => res(result), ms));
}
