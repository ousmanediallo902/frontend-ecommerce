import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authService, produitService } from '../services';

const Home = () => {
  const currentUser = authService.getCurrentUser();
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProduits();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadProduits = async () => {
    try {
      const data = await produitService.getAllProduits();
      setProduits(data.slice(0, 6)); // Les 6 premiers produits
    } catch (error) {
      console.error('Erreur lors du chargement des produits:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 animate-fade-in">
              {currentUser ? `Bienvenue, ${currentUser.prenom} !` : 'Bienvenue sur notre boutique'}
            </h1>
            <p className="text-xl lg:text-2xl mb-8 opacity-90">
              Découvrez nos produits de qualité au meilleur prix
            </p>
            <div className="flex gap-4 justify-center flex-wrap">
              <Link
                to="/catalog"
                className="px-8 py-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
              >
                🛍️ Voir le Catalogue
              </Link>
              {!currentUser && (
                <Link
                  to="/register"
                  className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-indigo-600 transition-all duration-300"
                >
                  Créer un compte
                </Link>
              )}
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="rgb(249 250 251)" className="dark:fill-gray-900"/>
          </svg>
        </div>
      </section>

      {/* Catégories Populaires */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            🏷️ Catégories Populaires
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Explorez nos différentes catégories de produits
          </p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[
            { name: 'Électronique', icon: '💻', color: 'from-blue-500 to-cyan-500' },
            { name: 'Mode', icon: '👗', color: 'from-pink-500 to-rose-500' },
            { name: 'Maison', icon: '🏠', color: 'from-green-500 to-emerald-500' },
            { name: 'Sport', icon: '⚽', color: 'from-orange-500 to-red-500' },
          ].map((cat, index) => (
            <Link
              key={index}
              to="/catalog"
              className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group"
            >
              <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r ${cat.color} text-white text-4xl mb-4 group-hover:scale-110 transition-transform`}>
                {cat.icon}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                {cat.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* Produits en Vedette */}
      <section className="bg-white dark:bg-gray-800 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
              ⭐ Produits en Vedette
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Nos meilleures ventes et nouveautés
            </p>
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {produits.map((produit) => (
                <Link
                  key={produit.id}
                  to={`/products/${produit.id}`}
                  className="bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group"
                >
                  <div className="relative overflow-hidden">
                    <img
                      src={produit.imageUrl || 'https://via.placeholder.com/400x300'}
                      alt={produit.nom}
                      className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                    {produit.stock < 5 && produit.stock > 0 && (
                      <span className="absolute top-4 right-4 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold">
                        Derniers articles
                      </span>
                    )}
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2 line-clamp-1">
                      {produit.nom}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
                      {produit.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {produit.prix?.toFixed(2)} FCFA
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        Stock: {produit.stock}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Link
              to="/catalog"
              className="inline-block px-8 py-4 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition-colors shadow-lg"
            >
              Voir tous les produits →
            </Link>
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { 
              icon: '🚚', 
              title: 'Livraison Rapide', 
              desc: 'Livraison gratuite dès 50 000 FCFA d\'achat',
              color: 'bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400'
            },
            { 
              icon: '🔒', 
              title: 'Paiement Sécurisé', 
              desc: 'Vos transactions sont protégées',
              color: 'bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400'
            },
            { 
              icon: '↩️', 
              title: 'Retour Gratuit', 
              desc: '30 jours pour changer d\'avis',
              color: 'bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400'
            },
          ].map((advantage, index) => (
            <div 
              key={index}
              className="bg-white dark:bg-gray-800 rounded-xl p-8 text-center hover:shadow-lg transition-shadow"
            >
              <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full ${advantage.color} text-3xl mb-4`}>
                {advantage.icon}
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                {advantage.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {advantage.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to Action */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="text-3xl lg:text-5xl font-bold mb-4">
            Prêt à commencer ?
          </h2>
          <p className="text-xl mb-8 opacity-90">
            Inscrivez-vous maintenant et profitez de -10% sur votre première commande
          </p>
          {!currentUser ? (
            <Link
              to="/register"
              className="inline-block px-8 py-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              S'inscrire gratuitement
            </Link>
          ) : (
            <Link
              to="/catalog"
              className="inline-block px-8 py-4 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 transform hover:scale-105 shadow-lg"
            >
              Commencer à acheter
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};

export default Home;