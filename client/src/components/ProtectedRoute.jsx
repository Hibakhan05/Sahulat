import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { roleHome } from './Navbar.jsx';
import { Spinner } from './ui.jsx';

export default function ProtectedRoute({ roles, children }) {
  const { user, token } = useAuth();

  if (!token) return <Navigate to="/login" replace />;
  if (!user) return <Spinner label="Restoring your session..." />;
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={roleHome(user.role)} replace />;
  }
  return children || <Outlet />;
}
