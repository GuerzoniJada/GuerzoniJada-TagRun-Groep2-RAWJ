// routes/admin/_layout.tsx
import { Outlet, Navigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

export default function AdminLayout() {
  const { loading, loggedIn } = useAuth();

  if (loading) return <p>Authenticatie controleren...</p>;

  if (!loggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
