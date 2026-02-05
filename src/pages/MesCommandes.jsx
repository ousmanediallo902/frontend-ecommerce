import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { commandeService, authService } from '../services';

export default function MesCommandes() {
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [commandes, setCommandes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('ALL'); // ALL, PAYEE, EN_LIVRAISON, LIVREE, ANNULEE

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    loadCommandes();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCommandes = async () => {
    try {
      setLoading(true);
      const data = await commandeService.getCommandesByUser(currentUser.id);
      // Trier par date décroissante (plus récentes en premier)
      const sorted = data.sort((a, b) => new Date(b.dateCommande) - new Date(a.dateCommande));
      setCommandes(sorted);
    } catch (err) {
      setError('Erreur lors du chargement des commandes');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFacture = async (factureId) => {
    try {
      const pdfBlob = await commandeService.downloadFacture(factureId);
      
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture-${factureId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert('Erreur lors du téléchargement de la facture');
    }
  };

  const filteredCommandes = filter === 'ALL' 
    ? commandes 
    : commandes.filter(c => c.statut === filter);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            📦 Mes Commandes
          </h1>
          <Link
            to="/catalog"
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            🛍️ Continuer mes achats
          </Link>
        </div>

        {/* Filtres */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {[
            { value: 'ALL', label: '🔍 Toutes' },
            { value: 'PAYEE', label: '💳 Payée' },
            { value: 'EN_LIVRAISON', label: '🚚 En livraison' },
            { value: 'LIVREE', label: '✅ Livrées' },
            { value: 'ANNULEE', label: '❌ Annulées' }
          ].map((f) => (
            <button
              key={f.value}
              onClick={() => setFilter(f.value)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                filter === f.value
                  ? 'bg-indigo-600 text-white'
                  : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-red-600 dark:text-red-400">{error}</p>
          </div>
        )}

        {filteredCommandes.length === 0 ? (
          <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="text-6xl mb-4">📦</div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Aucune commande trouvée
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {filter === 'ALL' 
                ? 'Vous n\'avez pas encore passé de commande'
                : `Aucune commande avec le statut "${filter}"`
              }
            </p>
            <Link
              to="/catalog"
              className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Découvrir nos produits
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredCommandes.map((commande) => (
              <CommandeCard
                key={commande.id}
                commande={commande}
                onDownloadFacture={handleDownloadFacture}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function CommandeCard({ commande, onDownloadFacture }) {
  const [expanded, setExpanded] = useState(false);

  const getStatutStyle = (statut) => {
    switch (statut) {
      case 'EN_COURS':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'PAYEE':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'EN_LIVRAISON':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'LIVREE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'ANNULEE':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const getStatutIcon = (statut) => {
    switch (statut) {
      case 'EN_COURS':
        return '⏳';
      case 'PAYEE':
        return '💳';
      case 'EN_LIVRAISON':
        return '🚚';
      case 'LIVREE':
        return '✅';
      case 'ANNULEE':
        return '❌';
      default:
        return '📦';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Commande</p>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                #{commande.id}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
              <p className="text-gray-900 dark:text-white">
                {new Date(commande.dateCommande).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric'
                })}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Total</p>
              <p className="text-lg font-bold text-indigo-600 dark:text-indigo-400">
                {commande.total?.toLocaleString()} FCFA
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatutStyle(commande.statut)}`}>
              {getStatutIcon(commande.statut)} {commande.statut}
            </span>
            
            <button
              onClick={() => setExpanded(!expanded)}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              {expanded ? '▲' : '▼'}
            </button>
          </div>
        </div>
      </div>

      {/* Détails expandable */}
      {expanded && (
        <div className="p-6 bg-gray-50 dark:bg-gray-900/50">
          <div className="space-y-4">
            {/* Articles */}
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                📦 Articles ({commande.lignes?.length || 0})
              </h4>
              <div className="space-y-2">
                {commande.lignes?.map((ligne, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 px-4 bg-white dark:bg-gray-800 rounded-lg"
                  >
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white font-medium">
                        {ligne.produitNom}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Qté: {ligne.quantite} × {ligne.prixUnitaire?.toLocaleString()} FCFA
                      </p>
                    </div>
                    <p className="text-gray-900 dark:text-white font-semibold">
                      {ligne.sousTotal?.toLocaleString()} FCFA
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Adresse de livraison */}
            {commande.adresseLivraison && (
              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">
                  📍 Adresse de livraison
                </h4>
                <div className="text-sm space-y-1">
                  <p className="text-gray-900 dark:text-white font-medium">
                    {commande.adresseLivraison.ville}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {commande.adresseLivraison.adresseComplete}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    📞 {commande.adresseLivraison.telephone}
                  </p>
                </div>
              </div>
            )}

            {/* Référence paiement */}
            {commande.referencePaiement && (
              <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                  Référence de paiement
                </p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">
                  {commande.referencePaiement}
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3">
              {commande.factureId && (
                <button
                  onClick={() => onDownloadFacture(commande.factureId)}
                  className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  📄 Télécharger la facture
                </button>
              )}
              <Link
                to={`/commande/${commande.id}`}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-center transition-colors"
              >
                👁️ Voir les détails
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
