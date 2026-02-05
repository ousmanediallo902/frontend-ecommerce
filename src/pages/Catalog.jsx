import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { produitService, panierService } from '../services';
import { PublicNavbar } from '../components';
import { useAuth } from '../hooks';

export default function Catalog({ darkMode }) {
  const navigate = useNavigate();
  const { getCurrentUser } = useAuth();
  const user = getCurrentUser(); // Récupérer l'utilisateur connecté
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [panierCount, setPanierCount] = useState(0);

  useEffect(() => {
    loadProduits();
    updatePanierCount();
  }, []);

  const toggleTheme = () => {
    // La fonction toggle est maintenant gérée par App.jsx
    const event = new CustomEvent('toggleTheme');
    window.dispatchEvent(event);
  };

  const loadProduits = async () => {
    try {
      setLoading(true);
      const data = await produitService.getAllProduits();
      console.log('Produits chargés:', data); // Debug
      setProduits(data);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updatePanierCount = () => {
    setPanierCount(panierService.getItemCount());
  };

  const handleAddToCart = (produit) => {
    try {
      panierService.addToPanier(produit, 1);
      updatePanierCount();
      // Notification simple
      alert(`${produit.nom} ajouté au panier !`);
    } catch (err) {
      alert('Erreur lors de l\'ajout au panier');
    }
  };

  const handlePanierClick = () => {
    navigate('/login', { state: { from: '/panier' } });
  };

  const filteredProduits = produits.filter(produit =>
    produit.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produit.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navbar public seulement si l'utilisateur n'est pas connecté */}
      {!user && <PublicNavbar darkMode={darkMode} toggleTheme={toggleTheme} />}

      {/* Contenu principal avec padding-top pour le navbar fixe */}
      <div className={user ? "" : "pt-16"}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Titre */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
              🛍️ Catalogue Produits
            </h1>
            <p className="text-gray-600 dark:text-gray-400">
              Découvrez notre sélection de produits
            </p>
          </div>

          {/* Barre de recherche */}
          <div className="mb-8">
            <input
              type="text"
              placeholder="🔍 Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {error && (
            <div className="mb-8 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {/* Grille de produits */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProduits.map((produit) => (
              <ProductCard
                key={produit.id}
                produit={produit}
                onAddToCart={handleAddToCart}
              />
            ))}
          </div>

          {filteredProduits.length === 0 && !loading && (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400 text-lg">
                Aucun produit trouvé
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ProductCard({ produit, onAddToCart }) {
  const [imageError, setImageError] = useState(false);

  // Debug: afficher la structure du produit
  console.log('Produit individuel:', produit);
  console.log('Stock disponible:', produit.quantiteEnStock);

  // Vérifier différentes propriétés possibles pour le stock
  const stock = produit.quantiteEnStock || produit.quantite_en_stock || produit.stock || produit.quantite || 0;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow">
      <Link to={`/produit/${produit.id}`}>
        <div className="h-48 bg-gray-200 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
          {!imageError && produit.imageUrl ? (
            <img
              src={produit.imageUrl}
              alt={produit.nom}
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              onError={() => setImageError(true)}
            />
          ) : (
            <span className="text-6xl">📦</span>
          )}
        </div>
      </Link>

      <div className="p-4">
        <Link to={`/produit/${produit.id}`}>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 hover:text-indigo-600 dark:hover:text-indigo-400">
            {produit.nom}
          </h3>
        </Link>
        
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {produit.description || 'Aucune description'}
        </p>

        <div className="flex items-center justify-between">
          <div>
            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
              {produit.prix?.toLocaleString()} FCFA
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Stock: {stock}
            </p>
          </div>

          <button
            onClick={() => onAddToCart(produit)}
            disabled={!stock || stock <= 0}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              stock > 0
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
          >
            {stock > 0 ? '🛒 Ajouter' : 'Rupture'}
          </button>
        </div>
      </div>
    </div>
  );
}
