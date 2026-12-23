import { createContext, useContext, useEffect, useState } from "react";
import * as auth from "../api/auth.api";
const Context = createContext();
export const useAuth = () => useContext(Context);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(
    JSON.parse(localStorage.getItem("cloudpulse_user") || "null"),
  );
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("cloudpulse_token")) return setLoading(false);
    auth
      .me()
      .then((r) => setUser(r.data.data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);
  const save = (data) => {
    localStorage.setItem("cloudpulse_token", data.token);
    localStorage.setItem("cloudpulse_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const logout = () => {
    localStorage.clear();
    setUser(null);
  };
  return (
    <Context.Provider value={{ user, loading, save, logout }}>
      {children}
    </Context.Provider>
  );
}
