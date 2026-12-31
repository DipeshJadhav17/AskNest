import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    api("/auth/me").then((d) => setUser(d.user)).catch(() => {}).finally(() => setChecking(false));
  }, []);

  const logout = async () => {
    try {
      await api("/auth/logout", {});
      setUser(null);
    } catch (err) {
      console.error(err);
    }
  };

  if (checking) return null;
  return <AuthContext.Provider value={{ user, setUser, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
