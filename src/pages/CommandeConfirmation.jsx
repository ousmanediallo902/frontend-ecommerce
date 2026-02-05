import { useEffect, useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { commandeService } from '../services';

export default function CommandeConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const [commande, setCommande] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (location.state?.commande) {
      setCommande(location.state.commande);
    } else {
      // Si pas de commande dans l'état, rediriger
      navigate('/mes-commandes');
    }
  }, [location, navigate]);

  const handleDownloadFacture = async () => {
    if (!commande?.factureId) {
      alert('Aucune facture disponible');
      return;
    }

    setDownloading(true);
    try {
      const pdfBlob = await commandeService.downloadFacture(commande.factureId);
      
      // Créer un lien de téléchargement
      const url = window.URL.createObjectURL(pdfBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `facture-${commande.factureId}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors du téléchargement:', error);
      alert('Erreur lors du téléchargement de la facture');
    } finally {
      setDownloading(false);
    }
  };

  if (!commande) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Confirmation visuelle */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
            <span className="text-5xl">✅</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Commande confirmée !
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Merci pour votre commande. Vous recevrez un email de confirmation.
          </p>
        </div>

        {/* Détails de la commande */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 mb-6">
          <div className="border-b border-gray-200 dark:border-gray-700 pb-4 mb-4">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
              📋 Détails de la commande
            </h2>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Numéro de commande</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  #{commande.id}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Date</p>
                <p className="text-lg font-semibold text-gray-900 dark:text-white">
                  {new Date(commande.dateCommande).toLocaleDateString('fr-FR')}
                </p>
              </div>
              
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">Statut</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${
                  commande.statut === 'LIVREE' 
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                    : commande.statut === 'EN_COURS'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
                    : 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
                }`}>
                  {commande.statut === 'LIVREE' ? '✅ Livrée' : commande.statut === 'EN_COURS' ? '🚚 En cours' : '❌ Annulée'}
                </span>
              </div>
              
              {commande.referencePaiement && (
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Référence paiement</p>
                  <p className="text-sm font-mono text-gray-900 dark:text-white">
                    {commande.referencePaiement}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Articles commandés */}
          <div className="mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
              Articles commandés
            </h3>
            <div className="space-y-3">
              {commande.lignes?.map((ligne, index) => (
                <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
                  <div className="flex-1">
                    <p className="text-gray-900 dark:text-white font-medium">
                      {ligne.produitNom}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Quantité: {ligne.quantite} × {ligne.prixUnitaire?.toLocaleString()} FCFA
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
            <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                📍 Adresse de livraison
              </h3>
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
                {commande.adresseLivraison.instructionsLivraison && (
                  <p className="text-gray-500 dark:text-gray-500 italic mt-2">
                    💬 {commande.adresseLivraison.instructionsLivraison}
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Total */}
          <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
            <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-gray-900 dark:text-white">Total</span>
              <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                {commande.total?.toLocaleString()} FCFA
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {commande.factureId && (
            <button
              onClick={handleDownloadFacture}
              disabled={downloading}
              className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {downloading ? '⏳ Téléchargement...' : '📄 Télécharger la facture'}
            </button>
          )}
          
          <Link
            to="/mes-commandes"
            className="block w-full px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 font-semibold text-center transition-colors"
          >
            📦 Voir toutes mes commandes
          </Link>
          
          <Link
            to="/catalog"
            className="block w-full px-6 py-3 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-900/20 font-semibold text-center transition-colors"
          >
            🛍️ Continuer mes achats
          </Link>
        </div>
      </div>
    </div>
  );
}
