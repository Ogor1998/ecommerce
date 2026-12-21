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
  useEffect(() => {
    const checkAuth = async () => {
      setLoading(true);
      try {
        const res = await userCheckAuth();
        if (res.data.isLoggedIn) {
          console.log("CHECK AUTH RESPONSE:", res.data);
          setIsLoggedIn(true);
          setCurrentUser(res.data.user);
        } else {
          setIsLoggedIn(false);
          setCurrentUser(null);
        }
      } catch {
        setIsLoggedIn(false);
        setCurrentUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
