import React from 'react';
import { NavLink } from 'react-router-dom';
import { authService } from '../services';

const Sidebar = ({ sidebarOpen, setSidebarOpen, darkMode }) => {
  const user = authService.getCurrentUser();
  
  const menuItems = [
    { icon: '🏠', label: 'Accueil', path: '/accueil' },
    { icon: '🛍️', label: 'Catalogue', path: '/catalog' },
    { icon: '🛒', label: 'Panier', path: '/panier' },
    { icon: '📦', label: 'Mes Commandes', path: '/mes-commandes' },
    { icon: '👤', label: 'Profil', path: '/profile' },
    { icon: '📊', label: 'Dashboard', path: '/dashboard' },
    { icon: '👥', label: 'Utilisateurs', path: '/users', adminOnly: true },
    { icon: '📦', label: 'Produits', path: '/products', adminOnly: true },
    // { icon: '📁', label: 'Projets', path: '/projects' },
    // { icon: '📋', label: 'Tâches', path: '/tasks' },
    // { icon: '📞', label: 'Contact', path: '/contact' },
    { icon: 'ℹ️', label: 'À propos', path: '/about' },
    { icon: '⚙️', label: 'Paramètres', path: '/settings' },
  ];

  // Filtrer les items selon le rôle
  const filteredMenuItems = menuItems.filter(item => {
    if (item.adminOnly) {
      return user?.role === 'ADMIN';
    }
    return true;
  });

  return (
    <>
      {/* Toggle fixe (toujours visible) */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        title={sidebarOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
        className={`fixed top-20 left-2 z-50 w-10 h-10 flex items-center justify-center rounded-full shadow-md border
          transition-transform duration-200 focus:outline-none ${
            darkMode
              ? 'bg-gray-700 text-white border-gray-600'
              : 'bg-white text-gray-700 border-gray-300'
          }`}
      >
        {/* Affiche chevron dans le sens inverse : ◀ quand ouvert (pour replier), ▶ quand fermé (pour ouvrir) */}
        <span className="text-lg pointer-events-none">
          {sidebarOpen ? '◀' : '▶'}
        </span>
      </button>

      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 w-64 h-screen transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:static lg:inset-0
          ${darkMode ? 'bg-gray-800 border-r border-gray-700' : 'bg-white/80 backdrop-blur-md border-r border-gray-200'}`}
      >
        <div className="flex flex-col h-full">
          {/* En-tête sidebar */}
          <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Navigation
            </h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              Explorez les fonctionnalités
            </p>
          </div>

          {/* Menu items */}
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            {filteredMenuItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.path}
                className={({ isActive }) =>
                  `w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    darkMode
                      ? isActive
                        ? 'bg-gray-700 text-white'
                        : 'hover:bg-gray-700 text-gray-300 hover:text-white'
                      : isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'hover:bg-gray-100 text-gray-700 hover:text-gray-900'
                  }`
                }
                onClick={() => {
                  // fermer le sidebar sur mobile après le click
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
              >
                <span className="text-xl transform group-hover:scale-110 transition-transform">
                  {item.icon}
                </span>
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Pied de page sidebar */}
          <div className={`p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <div className={`p-3 rounded-lg text-center ${darkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
              <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Version 1.0.0</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
