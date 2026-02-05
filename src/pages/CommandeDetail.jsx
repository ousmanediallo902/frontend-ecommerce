import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { commandeService, authService } from '../services';

export default function CommandeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = authService.getCurrentUser();
  const [commande, setCommande] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }
    loadCommande();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadCommande = async () => {
    try {
      setLoading(true);
      const data = await commandeService.getCommandeById(id);
      
      // Vérifier que la commande appartient à l'utilisateur (sauf admin)
      if (currentUser.role !== 'ADMIN' && data.userId !== currentUser.id) {
        setError('Vous n\'avez pas accès à cette commande');
        return;
      }
      
      setCommande(data);
    } catch (err) {
      setError('Erreur lors du chargement de la commande');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadFacture = async () => {
    if (!commande?.factureId) {
      alert('Aucune facture disponible');
      return;
    }

    setDownloading(true);
    try {
      const pdfBlob = await commandeService.downloadFacture(commande.factureId);
      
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

  const handleConfirmerReception = async () => {
    if (!window.confirm('Confirmez-vous avoir reçu cette commande ?')) {
      return;
    }

    try {
      await commandeService.marquerCommeLivree(commande.id);
      alert('✅ Commande marquée comme livrée !');
      loadCommande(); // Recharger les données
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la confirmation de réception');
    }
  };

  const handleAnnulerCommande = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler cette commande ?')) {
      return;
    }

    try {
      await commandeService.annulerCommande(commande.id);
      alert('❌ Commande annulée');
      loadCommande(); // Recharger les données
    } catch (error) {
      console.error('Erreur:', error);
      alert(error || 'Erreur lors de l\'annulation de la commande');
    }
  };

  const handleChangerStatut = async (nouveauStatut) => {
    if (!window.confirm(`Changer le statut vers ${nouveauStatut} ?`)) {
      return;
    }

    try {
      let updatedCommande;
      switch (nouveauStatut) {
        case 'PAYEE':
          updatedCommande = await commandeService.marquerCommePayee(commande.id);
          break;
        case 'EN_LIVRAISON':
          updatedCommande = await commandeService.marquerEnLivraison(commande.id);
          break;
        case 'LIVREE':
          updatedCommande = await commandeService.marquerCommeLivree(commande.id);
          break;
        case 'ANNULEE':
          updatedCommande = await commandeService.annulerCommande(commande.id);
          break;
        default:
          updatedCommande = await commandeService.updateStatut(commande.id, nouveauStatut);
      }
      alert(`✅ Statut mis à jour vers ${nouveauStatut}`);
      loadCommande(); // Recharger les données
    } catch (error) {
      console.error('Erreur:', error);
      alert(error || 'Erreur lors du changement de statut');
    }
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{error}</h2>
          <Link
            to="/mes-commandes"
            className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            ← Retour à mes commandes
          </Link>
        </div>
      </div>
    );
  }

  if (!commande) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6">
          <Link
            to="/mes-commandes"
            className="text-indigo-600 dark:text-indigo-400 hover:underline mb-4 inline-block"
          >
            ← Retour à mes commandes
          </Link>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Commande #{commande.id}
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                Passée le {new Date(commande.dateCommande).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatutStyle(commande.statut)}`}>
              {commande.statut === 'EN_COURS' ? '⏳ En cours' :
               commande.statut === 'PAYEE' ? '💳 Payée' :
               commande.statut === 'EN_LIVRAISON' ? '🚚 En livraison' :
               commande.statut === 'LIVREE' ? '✅ Livrée' :
               '❌ Annulée'}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Détails de la commande */}
          <div className="lg:col-span-2 space-y-6">
            {/* Articles */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                📦 Articles commandés
              </h2>
              <div className="space-y-4">
                {commande.lignes?.map((ligne, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between py-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
                  >
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {ligne.produitNom}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        Prix unitaire: {ligne.prixUnitaire?.toLocaleString()} FCFA
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Quantité: {ligne.quantite}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-gray-900 dark:text-white">
                        {ligne.sousTotal?.toLocaleString()} FCFA
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Adresse de livraison */}
            {commande.adresseLivraison && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  📍 Adresse de livraison
                </h2>
                <div className="space-y-2">
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {commande.adresseLivraison.ville}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    {commande.adresseLivraison.adresseComplete}
                  </p>
                  <p className="text-gray-600 dark:text-gray-400">
                    📞 {commande.adresseLivraison.telephone}
                  </p>
                  {commande.adresseLivraison.instructionsLivraison && (
                    <p className="text-sm text-gray-500 dark:text-gray-500 italic mt-2">
                      💬 Instructions: {commande.adresseLivraison.instructionsLivraison}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Informations de paiement */}
            {commande.referencePaiement && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  💳 Informations de paiement
                </h2>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Référence:</span>
                    <span className="font-mono text-sm text-gray-900 dark:text-white">
                      {commande.referencePaiement}
                    </span>
                  </div>
                  {commande.paiementId && (
                    <div className="flex justify-between">
                      <span className="text-gray-600 dark:text-gray-400">ID Paiement:</span>
                      <span className="font-mono text-sm text-gray-900 dark:text-white">
                        {commande.paiementId}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Résumé */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-4 space-y-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                  💰 Résumé
                </h2>
                <div className="space-y-3">
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Sous-total</span>
                    <span>{commande.total?.toLocaleString()} FCFA</span>
                  </div>
                  <div className="flex justify-between text-gray-600 dark:text-gray-400">
                    <span>Livraison</span>
                    <span className="text-green-600 font-semibold">Gratuite</span>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-700 pt-3">
                    <div className="flex justify-between">
                      <span className="text-xl font-bold text-gray-900 dark:text-white">Total</span>
                      <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">
                        {commande.total?.toLocaleString()} FCFA
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-3">
                {/* Boutons pour CLIENT */}
                {currentUser.role !== 'ADMIN' && (
                  <>
                    {/* Client peut confirmer réception si EN_LIVRAISON */}
                    {commande.statut === 'EN_LIVRAISON' && (
                      <button
                        onClick={handleConfirmerReception}
                        className="w-full px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
                      >
                        ✅ Confirmer la réception
                      </button>
                    )}
                  </>
                )}

                {/* Boutons pour ADMIN */}
                {currentUser.role === 'ADMIN' && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                      🔧 Actions administrateur
                    </p>
                    
                    {commande.statut === 'PAYEE' && (
                      <button
                        onClick={() => handleChangerStatut('EN_LIVRAISON')}
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                      >
                        🚚 Expédier la commande
                      </button>
                    )}
                    
                    {commande.statut === 'EN_LIVRAISON' && (
                      <button
                        onClick={() => handleChangerStatut('LIVREE')}
                        className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                      >
                        ✅ Marquer comme Livrée
                      </button>
                    )}
                    
                    {commande.statut !== 'ANNULEE' && commande.statut !== 'LIVREE' && (
                      <button
                        onClick={() => handleChangerStatut('ANNULEE')}
                        className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm"
                      >
                        ❌ Annuler la commande
                      </button>
                    )}
                  </div>
                )}

                {/* Télécharger facture (tous) */}
                {commande.factureId && (
                  <button
                    onClick={handleDownloadFacture}
                    disabled={downloading}
                    className="w-full px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {downloading ? '⏳ Téléchargement...' : '📄 Télécharger la facture'}
                  </button>
                )}
                
                <Link
                  to="/catalog"
                  className="block w-full px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-center transition-colors"
                >
                  🛍️ Continuer mes achats
                </Link>
              </div>

              {/* Aide */}
              <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-400">
                  <strong>Besoin d'aide ?</strong><br />
                  Contactez notre service client pour toute question concernant votre commande.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
