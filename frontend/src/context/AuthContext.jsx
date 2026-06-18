import { createContext, useContext, useState, useCallback } from "react";
import client from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("supportiq_user");
    return stored ? JSON.parse(stored) : null;
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const persistSession = (userData, token) => {
    localStorage.setItem("supportiq_token", token);
    localStorage.setItem("supportiq_user", JSON.stringify(userData));
    setUser(userData);
  };

  const login = useCallback(async (email, password) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const { data } = await client.post("/auth/login", { email, password });
      persistSession(data.user, data.token);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.message || "Login failed. Please try again.");
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const register = useCallback(async (form) => {
    setAuthLoading(true);
    setAuthError("");
    try {
      const { data } = await client.post("/auth/register", form);
      persistSession(data.user, data.token);
      return true;
    } catch (err) {
      setAuthError(err.response?.data?.message || "Registration failed. Please try again.");
      return false;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("supportiq_token");
    localStorage.removeItem("supportiq_user");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, authLoading, authError, setAuthError }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
