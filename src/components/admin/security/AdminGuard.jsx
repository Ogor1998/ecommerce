import React from "react";
import { useAuth } from "../../../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";

const AdminGuard = () => {
  const { currentUser, loading } = useAuth();
  console.log("this is the current user", currentUser);

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (currentUser?.role !== "admin") {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminGuard;
