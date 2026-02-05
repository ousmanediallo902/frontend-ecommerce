import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { panierService } from '../services';

const PublicNavbar = ({ darkMode, toggleTheme }) => {
  const navigate = useNavigate();
  const panierCount = panierService.getItemCount();

  const handlePanierClick = () => {
    // Rediriger vers login si l'utilisateur veut accéder au panier
    navigate('/login', { state: { from: '/panier' } });
  };

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${
      darkMode 
        ? 'bg-gray-800 border-gray-700' 
        : 'bg-white/80 backdrop-blur-md border-gray-200'
    } border-b`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/catalog" className="flex items-center">
            <div className={`w-8 h-8 rounded-lg ${
              darkMode ? 'bg-indigo-500' : 'bg-gradient-to-r from-indigo-500 to-purple-600'
            }`}></div>
            <span className="ml-3 text-xl font-bold bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text text-transparent">
              Eléctoniques DE Qualité
            </span>
          </Link>

          {/* Menu central */}
          {/* <div className="hidden md:flex items-center space-x-6">
            <Link
              to="/catalog"
              className={`text-sm font-medium transition-colors ${
                darkMode 
                  ? 'text-gray-300 hover:text-white' 
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              🛍️ Catalogue
            </Link>
          </div> */}

          {/* Actions droite */}
          <div className="flex items-center space-x-4">
            {/* Bouton Panier */}
            <button
              onClick={handlePanierClick}
              className="relative p-2 rounded-lg transition-colors hover:bg-gray-100 dark:hover:bg-gray-700"
              title="Voir le panier (connexion requise)"
            >
              <span className="text-2xl">🛒</span>
              {panierCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                  {panierCount}
                </span>
              )}
            </button>

            {/* Bouton changement de thème */}
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-all duration-300 transform hover:scale-110 ${
                darkMode 
                  ? 'hover:bg-gray-700 text-yellow-300' 
                  : 'hover:bg-gray-100 text-gray-600'
              }`}
              aria-label="Changer le thème"
            >
              {darkMode ? (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {/* Boutons Connexion / Inscription */}
            <div className="flex items-center space-x-2">
              <Link
                to="/login"
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  darkMode 
                    ? 'bg-indigo-600 hover:bg-indigo-700 text-white' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                Se connecter
              </Link>
              <Link
                to="/register"
                className={`hidden sm:block px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  darkMode 
                    ? 'border border-gray-600 hover:bg-gray-700 text-white' 
                    : 'border border-gray-300 hover:bg-gray-100 text-gray-700'
                }`}
              >
                S'inscrire
              </Link>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default PublicNavbar;
