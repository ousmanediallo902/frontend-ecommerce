import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { panierService, authService } from '../services';

export default function Panier() {
  const navigate = useNavigate();
  const [panier, setPanier] = useState([]);
  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadPanier();
  }, []);

  const loadPanier = () => {
    const items = panierService.getPanier();
    setPanier(items);
  };

  const handleUpdateQuantite = (produitId, newQuantite) => {
    panierService.updateQuantite(produitId, newQuantite);
    loadPanier();
  };

  const handleRemoveItem = (produitId) => {
    if (confirm('Retirer cet article du panier ?')) {
      panierService.removeFromPanier(produitId);
      loadPanier();
    }
  };

  const handleClearPanier = () => {
    if (confirm('Vider tout le panier ?')) {
      panierService.clearPanier();
      loadPanier();
    }
  };

  const handleCheckout = () => {
    if (!currentUser) {
      // Rediriger vers la page de connexion
      alert('Veuillez vous connecter pour passer commande');
      navigate('/login');
    } else {
      // Rediriger vers la page de checkout
      navigate('/checkout');
    }
  };

  const total = panierService.getTotal();
  const itemCount = panierService.getItemCount();

  if (panier.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-9xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Votre panier est vide
          </h2>
          <Link
            to="/catalog"
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            Découvrir nos produits
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            🛒 Mon Panier ({itemCount} article{itemCount > 1 ? 's' : ''})
          </h1>
          <button
            onClick={handleClearPanier}
            className="text-red-600 hover:text-red-700 font-medium"
          >
            Vider le panier
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Liste des articles */}
          <div className="lg:col-span-2 space-y-4">
            {panier.map((item) => (
              <PanierItem
                key={item.produit.id}
                item={item}
                onUpdateQuantite={handleUpdateQuantite}
                onRemove={handleRemoveItem}
              />
            ))}
          </div>

          {/* Résumé de la commande */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Résumé de la commande
              </h2>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Sous-total ({itemCount} articles)</span>
                  <span>{total.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Livraison</span>
                  <span className="text-green-600">Gratuite</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                  <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                    <span>Total</span>
                    <span>{total.toLocaleString()} FCFA</span>
                  </div>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition-colors mb-4"
              >
                {currentUser ? 'Passer la commande' : 'Se connecter pour commander'}
              </button>

              <Link
                to="/catalog"
                className="block text-center text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                ← Continuer mes achats
              </Link>

              {!currentUser && (
                <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                  <p className="text-sm text-yellow-800 dark:text-yellow-400">
                    💡 Connectez-vous pour finaliser votre commande
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PanierItem({ item, onUpdateQuantite, onRemove }) {
  const [imageError, setImageError] = useState(false);
  const { produit, quantite } = item;
  const subtotal = produit.prix * quantite;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <div className="flex gap-6">
        {/* Image */}
        <Link to={`/produit/${produit.id}`} className="flex-shrink-0">
          <div className="w-24 h-24 bg-gray-200 dark:bg-gray-700 rounded-lg flex items-center justify-center">
            {!imageError && produit.imageUrl ? (
              <img
                src={produit.imageUrl}
                alt={produit.nom}
                className="w-full h-full object-cover rounded-lg"
                onError={() => setImageError(true)}
              />
            ) : (
              <span className="text-4xl">📦</span>
            )}
          </div>
        </Link>

        {/* Détails */}
        <div className="flex-1">
          <Link
            to={`/produit/${produit.id}`}
            className="text-lg font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
          >
            {produit.nom}
          </Link>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Prix unitaire: {produit.prix.toLocaleString()} FCFA
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Stock disponible: {produit.quantiteEnStock}
          </p>

          {/* Contrôles de quantité */}
          <div className="flex items-center gap-4 mt-4">
            <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
              <button
                onClick={() => onUpdateQuantite(produit.id, quantite - 1)}
                className="px-3 py-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
              >
                −
              </button>
              <span className="px-4 py-1 text-gray-900 dark:text-white font-medium">
                {quantite}
              </span>
              <button
                onClick={() => onUpdateQuantite(produit.id, quantite + 1)}
                disabled={quantite >= produit.quantiteEnStock}
                className="px-3 py-1 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
              >
                +
              </button>
            </div>

            <button
              onClick={() => onRemove(produit.id)}
              className="text-red-600 hover:text-red-700 text-sm font-medium"
            >
              🗑️ Retirer
            </button>
          </div>
        </div>

        {/* Prix total */}
        <div className="text-right">
          <p className="text-xl font-bold text-gray-900 dark:text-white">
            {subtotal.toLocaleString()} FCFA
          </p>
        </div>
      </div>
    </div>
  );
}
