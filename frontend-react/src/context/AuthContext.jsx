import { createContext, useContext, useState } from "react";
import {
  loginUser,
  registerUser,
  saveSession,
  getSession,
  clearSession,
} from "../services/authService";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => getSession());

  const login = async (credentials) => {
    const loggedInUser = await loginUser(credentials);
    saveSession(loggedInUser);
    setUser(loggedInUser);
  };

  const register = async (formData) => {
    const newUser = await registerUser(formData);
    saveSession(newUser);
    setUser(newUser);
  };

  const logout = () => {
    clearSession();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}