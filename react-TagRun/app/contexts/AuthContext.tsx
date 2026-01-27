import { createContext, useContext, useEffect, useState } from "react";
import { checkAdmin } from "../services/Auth/auth";

interface AuthContextType {
  loading: boolean;
  loggedIn: boolean;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  loading: true,
  loggedIn: false,
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);

  async function refresh() {
    setLoading(true);
    const ok = await checkAdmin();
    setLoggedIn(ok);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, []);

  return (
    <AuthContext.Provider value={{ loading, loggedIn, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
