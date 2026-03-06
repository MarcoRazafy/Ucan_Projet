import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Spinner from '../components/Spinner';

export function UserRoute({ children }) {
  const { user, userLoading } = useAuth();
  if (userLoading) return <div className="min-h-screen flex items-center justify-center"><Spinner color="red" size="lg" /></div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function AdminRoute({ children }) {
  const { admin, adminLoading } = useAuth();
  if (adminLoading) return <div className="min-h-screen flex items-center justify-center"><Spinner color="red" size="lg" /></div>;
  if (!admin) return <Navigate to="/admin/login" replace />;
  return children;
}
