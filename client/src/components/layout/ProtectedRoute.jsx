import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';
import { homeFor } from '../../utils/format';

export default function ProtectedRoute({ roles }) {
  const { isAuthed, role } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to={homeFor(role)} replace />;
  return <Outlet />;
}
