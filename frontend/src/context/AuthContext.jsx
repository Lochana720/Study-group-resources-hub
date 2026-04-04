import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(null);
  const [loading, setLoading] = useState(true);
  let logoutTimer;

  useEffect(() => {
    const stored = localStorage.getItem("auth");
    if (stored) {
      try {
        const data = JSON.parse(stored);
        const expiresAt = Number(data.expiresAt);
        // If expiresAt is valid and not expired, restore session
        if (data.token && (!expiresAt || isNaN(expiresAt) || expiresAt > Date.now())) {
          setAuth(data);
          if (expiresAt && !isNaN(expiresAt)) startLogoutTimer(expiresAt);
        } else if (expiresAt && !isNaN(expiresAt) && expiresAt <= Date.now()) {
          localStorage.removeItem("auth");
        }
      } catch {
        localStorage.removeItem("auth");
      }
    }
    setLoading(false);
  }, []);

  const startLogoutTimer = (expiresAt) => {
    const remaining = expiresAt - Date.now();
    logoutTimer = setTimeout(logout, remaining);
  };

  const login = (data) => {
    localStorage.setItem("auth", JSON.stringify(data));
    setAuth(data);
    startLogoutTimer(data.expiresAt);
  };

  const updateUser = (userData) => {
    if (auth) {
      const updatedAuth = { ...auth, user: userData };
      localStorage.setItem("auth", JSON.stringify(updatedAuth));
      setAuth(updatedAuth);
    }
  };

  const logout = () => {
    localStorage.removeItem("auth");
    setAuth(null);
    clearTimeout(logoutTimer);
  };

  return (
    <AuthContext.Provider
      value={{
        user: auth?.user,
        token: auth?.token,
        login,
        logout,
        updateUser,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
