import React, { createContext, useState, useContext, useEffect } from "react";
import { tokenUtils, userUtils } from "../services/api";

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check if user is logged in on component mount
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = () => {
    const token = tokenUtils.getToken();
    const savedUser = userUtils.getUser();

    if (token && tokenUtils.isTokenValid(token) && savedUser) {
      setUser(savedUser);
      setIsAuthenticated(true);
    } else {
      // Clear invalid token and user data
      tokenUtils.removeToken();
      userUtils.removeUser();
      setUser(null);
      setIsAuthenticated(false);
    }
    setLoading(false);
  };

  const login = (token, userData) => {
    tokenUtils.setToken(token);
    userUtils.setUser(userData);
    setUser(userData);
    setIsAuthenticated(true);
  };

  const logout = () => {
    tokenUtils.removeToken();
    userUtils.removeUser();
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (userData) => {
    const updatedUser = { ...user, ...userData };
    userUtils.setUser(updatedUser);
    setUser(updatedUser);
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    logout,
    updateUser,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
