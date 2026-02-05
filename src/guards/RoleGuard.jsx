// RoleGuard.jsx
import { Navigate } from "react-router-dom";
import { authService } from "../services";

const RoleGuard = ({ children, requiredRole }) => {
  const user = authService.getCurrentUser();

  // Si pas connecté → redirection vers /login
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Si le rôle ne correspond pas → redirection vers /unauthorized
  if (user.role !== requiredRole) {
    return <Navigate to="/unauthorized" />;
  }

  // Sinon, on affiche la page protégée
  return children;
};

export default RoleGuard;
