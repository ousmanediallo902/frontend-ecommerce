// AuthContext.jsx
import { createContext, useState, useContext } from "react";

// Création du contexte
export const AuthContext = createContext();

// Fournisseur du contexte (AuthProvider)
export const AuthProvider = ({ children }) => {
  // --- utilisateurs simulés ---
  const [users] = useState([
    { email: "admin", password: "admin", role: "admin" },
    { email: "user@example.com", password: "user123", role: "user" },
  ]);

  const [user, setUser] = useState(null);

  // --- fonction de connexion ---
  const login = (email, password) => {
    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );
    if (foundUser) {
      setUser(foundUser);
      return true;
    }
    return false;
  };

  // --- fonction de déconnexion ---
  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook pratique pour utiliser le contexte plus facilement
export const useAuth = () => useContext(AuthContext);
