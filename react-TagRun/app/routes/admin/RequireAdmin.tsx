import { Navigate } from "react-router";
import { useAuth } from "../../contexts/AuthContext";

export default function RequireAdmin({ children }: { children: JSX.Element }) {
  const { loading, loggedIn } = useAuth();

  if (loading) {
    return (
      <div style={{ padding: "20px", textAlign: "center" }}>
        <p>Authenticatie controleren...</p>
      </div>
    );
  }

  if (!loggedIn) {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
