import { createContext, useContext, useEffect, useState } from "react";
// import { checkAdmin } from "../services/Auth/auth";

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
  // NOTE: Admin auth checks disabled to allow unconditional access.
  const [loading, setLoading] = useState(false); // was: true
  const [loggedIn, setLoggedIn] = useState(true); // was: false

  async function refresh() {
    // Original implementation:
    // setLoading(true);
    // const ok = await checkAdmin();
    // setLoggedIn(ok);
    // setLoading(false);
    // Bypassed version:
    setLoading(false);
    setLoggedIn(true);
  }

  useEffect(() => {
    // refresh(); // Keeping disabled; already logged in by default
  }, []);

  return (
    <AuthContext.Provider value={{ loading, loggedIn, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
