import { useAuth } from "../../../context/AuthContext";
import { Navigate, Outlet } from "react-router-dom";
import { useLocation } from "react-router-dom";

const AdminGuard = () => {
  const { currentUser, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div>Loading...</div>;

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (currentUser.role !== "admin") {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default AdminGuard;
