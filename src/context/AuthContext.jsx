import React from "react";
import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { useNotification } from "./NotificationContext";
import { useNavigate } from "react-router-dom";
import { userLogout, userCheckAuth } from "../api/users";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const { setMessage } = useNotification();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = async () => {
    // const response = await axios.post('/logout', {}, { withCredentials: true })
    const response = await userLogout();
    console.log("this is log out message", response.data);
    setMessage({
      text: response.data?.message,

      severity: "error",
    });
    setIsLoggedIn(false);
    setCurrentUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await userCheckAuth();
      const user = res.data.isLoggedIn ? res.data.user : null;
      setIsLoggedIn(Boolean(user));
      setCurrentUser(user);
      return user;
    } catch (err) {
      setIsLoggedIn(false);
      setCurrentUser(null);
      setMessage({
        text: err?.response?.data?.message,
        severity: "error",
      });
    }
  };

  useEffect(() => {
    (async () => {
      setLoading(true);
      await refreshUser();
      setLoading(false);
    })();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        setIsLoggedIn,
        currentUser,
        setCurrentUser,
        logout,
        loading,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
