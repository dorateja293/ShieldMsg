import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api.js";
import { logoutSocket } from "../services/socket.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem("sentinelchat_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      localStorage.removeItem("sentinelchat_user");
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("sentinelchat_token");
    if (!token) {
      setLoading(false);
      return;
    }

    let cancelled = false;
    const timeoutId = setTimeout(() => {
      if (!cancelled) setLoading(false);
    }, 12_000);

    api
      .get("/auth/me")
      .then(({ data }) => {
        if (cancelled) return;
        setUser(data.user);
        localStorage.setItem("sentinelchat_user", JSON.stringify(data.user));
      })
      .catch(() => {
        if (cancelled) return;
        logoutSocket();
        localStorage.removeItem("sentinelchat_token");
        localStorage.removeItem("sentinelchat_user");
        setUser(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
        clearTimeout(timeoutId);
      });

    return () => {
      cancelled = true;
      clearTimeout(timeoutId);
    };
  }, []);

  async function login(payload) {
    const { data } = await api.post("/auth/login", payload);
    localStorage.setItem("sentinelchat_token", data.token);
    localStorage.setItem("sentinelchat_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  async function register(payload) {
    const { data } = await api.post("/auth/register", payload);
    localStorage.setItem("sentinelchat_token", data.token);
    localStorage.setItem("sentinelchat_user", JSON.stringify(data.user));
    setUser(data.user);
  }

  function logout() {
    logoutSocket();
    localStorage.removeItem("sentinelchat_token");
    localStorage.removeItem("sentinelchat_user");
    setUser(null);
  }

  const value = useMemo(() => ({ user, loading, login, register, logout, setUser }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
