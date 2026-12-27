import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { loading, isSuperAdmin, user, isConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card" style={{ textAlign: 'center' }}>
          <p className="text-muted">Verifying administrator session…</p>
        </div>
      </div>
    );
  }

  if (!isConfigured || !user || !isSuperAdmin) {
    if (user && !isSuperAdmin) {
      return (
        <div className="auth-page">
          <div className="auth-card" style={{ textAlign: 'center' }}>
            <ShieldAlert size={36} color="#992B24" style={{ margin: '0 auto 1rem' }} />
            <h2>Access Restricted</h2>
            <p className="text-muted mt-1">
              This dashboard is restricted strictly to the two authorized Super Admin accounts
              of Shree Vakrthonda Foundation.
            </p>
          </div>
        </div>
      );
    }
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  return children;
}
