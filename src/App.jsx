import { useState, useEffect } from "react";
import { Routes, Route, useLocation, Navigate, useNavigate } from "react-router-dom";
import  {Layout } from "./layout";
import MainContent from "./MainContent";
import { Dashboard, About, Contact, Profile, Home, UserManagement, ProductManagement, Catalog, ProductDetail, Panier, Checkout, CommandeConfirmation, MesCommandes, CommandeDetail } from "./pages";
import { ProtectedRoute, RoleGuard } from "./guards";
import Login from "./Login";
import Register from "./Register";
import Unauthorized from "./Unauthorized";


function App() {
  const [darkMode, setDarkMode] = useState(() => {
    // Initialiser depuis localStorage
    const savedDarkMode = localStorage.getItem('darkMode');
    return savedDarkMode === 'true';
  });

  // ✅ Initialisation directe depuis localStorage
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const location = useLocation();
  const navigate = useNavigate();

  // Appliquer la classe 'dark' à l'élément HTML
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    localStorage.setItem('darkMode', darkMode.toString());
  }, [darkMode]);

  // Écouter l'événement de toggle depuis les pages publiques
  useEffect(() => {
    const handleToggleTheme = () => {
      setDarkMode(prev => !prev);
    };
    
    window.addEventListener('toggleTheme', handleToggleTheme);
    
    return () => {
      window.removeEventListener('toggleTheme', handleToggleTheme);
    };
  }, []);

  const toggleTheme = () => setDarkMode(!darkMode);

  const handleLogin = (loggedUser) => {
    setUser(loggedUser);
    localStorage.setItem("user", JSON.stringify(loggedUser));
    navigate("/accueil");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Cacher Navbar et Sidebar sur les pages publiques
  const publicRoutes = ["/login", "/register", "/unauthorized"];
  const isProductDetail = location.pathname.startsWith("/produit/");
  // Pour /catalog, masquer le layout seulement si l'utilisateur n'est pas connecté
  const isCatalog = location.pathname === "/catalog";
  const hideLayout = publicRoutes.includes(location.pathname) || isProductDetail || (isCatalog && !user);

  return (
    <Layout
      darkMode={darkMode}
      toggleTheme={toggleTheme}
      user={user}
      onLogin={handleLogin}
      onLogout={handleLogout}
      hideLayout={hideLayout}
    >
      <Routes>
        {/* Route racine */}
        <Route 
          path="/" 
          element={<Navigate to={user ? "/accueil" : "/catalog"} replace />} 
        />

        {/* Routes publiques */}
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
        <Route path="/catalog" element={<Catalog darkMode={darkMode} />} />
        <Route path="/produit/:id" element={<ProductDetail darkMode={darkMode} />} />

        {/* Routes protégées */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute user={user}>
              <Dashboard darkMode={darkMode} />
            </ProtectedRoute>
          }
        />
        <Route 
        path="/accueil" 
        element={
          <ProtectedRoute user={user}>
        <Home darkMode={darkMode} />
        </ProtectedRoute>
      } />
      <Route 
      path="/about" 
      element={
       <ProtectedRoute user={user}>  
      <About darkMode={darkMode} />
      </ProtectedRoute>
      } />
      <Route
       path="/contact"
        element={
        <ProtectedRoute user={user}>
         <Contact darkMode={darkMode} />
        </ProtectedRoute>
        } />

        <Route
       path="/profile"
        element={
        <ProtectedRoute user={user}>
         <Profile darkMode={darkMode} />
        </ProtectedRoute>
        } />

        <Route
          path="/panier"
          element={
            <ProtectedRoute user={user}>
              <Panier darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        {/* Checkout et Commandes */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute user={user}>
              <Checkout darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/commande-confirmation"
          element={
            <ProtectedRoute user={user}>
              <CommandeConfirmation darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/mes-commandes"
          element={
            <ProtectedRoute user={user}>
              <MesCommandes darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/commande/:id"
          element={
            <ProtectedRoute user={user}>
              <CommandeDetail darkMode={darkMode} />
            </ProtectedRoute>
          }
        />

        {/* Route admin */}
        <Route
          path="/admin"
          element={
            <RoleGuard user={user} requiredRole="admin">
              <MainContent darkMode={darkMode} />
            </RoleGuard>
          }
        />

        {/* Gestion des utilisateurs - Admin seulement */}
        <Route
          path="/users"
          element={
            <ProtectedRoute user={user}>
              <RoleGuard requiredRole="ADMIN">
                <UserManagement darkMode={darkMode} />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        {/* Gestion des produits - Admin seulement */}
        <Route
          path="/products"
          element={
            <ProtectedRoute user={user}>
              <RoleGuard requiredRole="ADMIN">
                <ProductManagement darkMode={darkMode} />
              </RoleGuard>
            </ProtectedRoute>
          }
        />

        {/* Pages standards */}
        

        

        {/* Redirection par défaut */}
        <Route
          path="*"
          element={<Navigate to={user ? "/accueil" : "/login"} replace />}
        />
      </Routes>
    </Layout>
  );
}

export default App;
