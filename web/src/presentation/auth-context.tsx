import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { hasPermission, type Can, type PermissionCatalog } from "../domain/permissions";
import type { User } from "../domain/user";
import { useServices } from "./services";

interface AuthState {
  user: User | null;
  catalog: PermissionCatalog | null;
  ready: boolean;
  can: Can;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const { login, logout, restoreSession, loadPermissionCatalog } = useServices();
  const [user, setUser] = useState<User | null>(null);
  const [catalog, setCatalog] = useState<PermissionCatalog | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    restoreSession.execute()
      .then(async (restored) => {
        if (restored) setCatalog(await loadPermissionCatalog.execute());
        setUser(restored);
      })
      .catch(() => setUser(null))
      .finally(() => setReady(true));

    const onExpired = () => setUser(null);
    window.addEventListener("helpdesk:session-expired", onExpired);
    return () => window.removeEventListener("helpdesk:session-expired", onExpired);
  }, [restoreSession, loadPermissionCatalog]);

  const can = useCallback<Can>(
    (key) => !!user && !!catalog && hasPermission(catalog, user.permissions, key),
    [user, catalog]
  );

  const value = useMemo<AuthState>(() => ({
    user,
    catalog,
    ready,
    can,
    login: async (email, password) => {
      const logged = await login.execute(email, password);
      setCatalog(await loadPermissionCatalog.execute());
      setUser(logged);
    },
    logout: async () => { await logout.execute(); setUser(null); setCatalog(null); }
  }), [user, catalog, ready, can, login, logout, loadPermissionCatalog]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthState => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("AuthProvider manquant");
  return ctx;
};
