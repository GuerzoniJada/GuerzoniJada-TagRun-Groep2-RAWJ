// routes/admin/_layout.tsx
import { Outlet, useNavigate } from 'react-router';
import { useAuth } from '../../contexts/AuthContext';
import Unauthorized from './401';

export default function AdminLayout() {
  const { loading, loggedIn } = useAuth();

  if (loading) return <p>Authenticatie controleren...</p>;

  if (!loggedIn) {
    return <Unauthorized />;
  }

  return <Outlet />;
}
