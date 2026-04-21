// src/hooks/useAuth.ts
// Central authentication context for the entire 3D Model Editor app

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { api } from "../services/api";

// ─── User Type ───────────────────────────────────────────────────────────────
export interface AuthUser {
  _id: string;
  username: string;
  displayName?: string;
  email: string;
  avatar?: string;
  bio?: string;
  earnings?: number;
  remixEarnings?: number;
  verified: boolean;
}

// ─── Context Value Type ──────────────────────────────────────────────────────
interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;

  login: (credentials: { email: string; password: string }) => Promise<AuthUser>;
  register: (data: {
    displayName?: string;
    username: string;
    email: string;
    password: string;
  }) => Promise<{ userId: string; message: string }>;

  verifyEmail: (data: { userId: string; verificationCode: string }) => Promise<AuthUser>;

  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Refresh current user profile
  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("accessToken");
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get("/users/me");   // Protected route
      setUser(data.data || data); // handle both {data} and direct response
    } catch (error) {
      console.error("Failed to refresh user:", error);
      setUser(null);
      localStorage.removeItem("accessToken");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize auth on app start
  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Login
  const login = async (credentials: { email: string; password: string }) => {
    const { data } = await api.post("/auth/login", credentials);
    const userData = data.user || data;

    // Save token (api interceptor will use it)
    localStorage.setItem("accessToken", data.accessToken);

    setUser(userData);
    return userData;
  };

  // Register
  const register = async (data: {
    displayName?: string;
    username: string;
    email: string;
    password: string;
  }) => {
    const response = await api.post("/auth/register", data);
    return response.data;
  };

  // Email Verification
  const verifyEmail = async (data: { userId: string; verificationCode: string }) => {
    const { data: responseData } = await api.post("/auth/verify-email", data);
    const verifiedUser = responseData.user || responseData;

    setUser(verifiedUser);
    return verifiedUser;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.warn("Logout failed on server, clearing locally anyway");
    } finally {
      localStorage.removeItem("accessToken");
      setUser(null);
    }
  };

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!user,
    loading,
    login,
    register,
    verifyEmail,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Custom Hook ─────────────────────────────────────────────────────────────
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}