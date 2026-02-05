import { Navigate } from 'react-router-dom';

export default function ProtectedRoute({ user, children }) {
  if (!user) {
    // si pas connecté, rediriger vers login
    return <Navigate to="/login" replace />;
  }
  return children;
}
