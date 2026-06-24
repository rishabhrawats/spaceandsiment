import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";

const AdminAuthContext = createContext(null);
const TOKEN_KEY = "space-siment-admin-token";
const EMAIL_KEY = "space-siment-admin-email";

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(() => window.localStorage.getItem(TOKEN_KEY) || "");
  const [email, setEmail] = useState(() => window.localStorage.getItem(EMAIL_KEY) || "");

  useEffect(() => {
    if (token) api.defaults.headers.common.Authorization = `Bearer ${token}`;
    else delete api.defaults.headers.common.Authorization;
  }, [token]);

  const login = async (credentials) => {
    const response = await api.post("/admin/login", credentials);
    setToken(response.data.token);
    setEmail(response.data.email);
    window.localStorage.setItem(TOKEN_KEY, response.data.token);
    window.localStorage.setItem(EMAIL_KEY, response.data.email);
    api.defaults.headers.common.Authorization = `Bearer ${response.data.token}`;
  };

  const logout = () => {
    setToken("");
    setEmail("");
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(EMAIL_KEY);
    delete api.defaults.headers.common.Authorization;
  };

  const value = useMemo(() => ({ token, email, isAdmin: Boolean(token), login, logout }), [token, email]);
  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export const useAdminAuth = () => useContext(AdminAuthContext);