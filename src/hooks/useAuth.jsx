import { useState } from 'react';
import { authService } from '../services';

/**
 * Hook personnalisé pour gérer l'authentification
 */
export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Login
  const login = async (email, motDePasse) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authService.login(email, motDePasse);
      return response;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Register
  const register = async (userData) => {
    setLoading(true);
    setError(null);
    try {
      const user = await authService.register(userData);
      return user;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    authService.logout();
  };

  // Vérifier si connecté
  const isAuthenticated = () => {
    return authService.isAuthenticated();
  };

  // Récupérer l'utilisateur courant
  const getCurrentUser = () => {
    return authService.getCurrentUser();
  };

  // Vérifier un rôle
  const hasRole = (role) => {
    return authService.hasRole(role);
  };

  return {
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated,
    getCurrentUser,
    hasRole,
    isAdmin: authService.isAdmin,
    isClient: authService.isClient,
    isUser: authService.isUser,
  };
}
