import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authAPI } from "@/lib/api";
import { mapUser } from "@/lib/mappers";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: "admin" | "doctor" | "patient" | "pharmacist";
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem("auth_user");
    if (!saved) return null;

    try {
      return JSON.parse(saved);
    } catch {
      localStorage.removeItem("auth_user");
      return null;
    }
  });
  const [loading, setLoading] = useState<boolean>(() => Boolean(localStorage.getItem("auth_token")));

  const refreshUser = useCallback(async () => {
    const response = await authAPI.getCurrentUser();
    const nextUser = mapUser(response.data);
    setUser(nextUser);
    localStorage.setItem("auth_user", JSON.stringify(nextUser));
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("auth_token");

    if (!token) {
      setLoading(false);
      return;
    }

    const restoreSession = async () => {
      try {
        await refreshUser();
      } catch {
        localStorage.removeItem("auth_token");
        localStorage.removeItem("auth_user");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    void restoreSession();
  }, [refreshUser]);

  const login = useCallback(async (email: string, password: string) => {
    setLoading(true);

    try {
      const response = await authAPI.login(email, password);
      const nextUser = mapUser(response.data.user);
      const token = response.data.token;

      localStorage.setItem("auth_token", token);
      localStorage.setItem("auth_user", JSON.stringify(nextUser));
      setUser(nextUser);

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "Login failed",
      };
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout, refreshUser, isAuthenticated: !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
