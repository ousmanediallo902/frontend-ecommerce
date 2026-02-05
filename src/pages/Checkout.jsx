import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { panierService, commandeService, authService, adresseLivraisonService } from '../services';

export default function Checkout() {
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(null);
  const [panier, setPanier] = useState([]);
  const [loading, setLoading] = useState(false);
  const [adresses, setAdresses] = useState([]);
  const [selectedAdresseId, setSelectedAdresseId] = useState(null);
  const [showNewAdresseForm, setShowNewAdresseForm] = useState(false);
  
  // Formulaire de commande
  const [formData, setFormData] = useState({
    modePaiement: 'CARTE_CREDIT',
    adresseComplete: '',
    ville: '',
    telephone: '',
    instructionsLivraison: '',
    parDefaut: false,
  });

  useEffect(() => {
    const user = authService.getCurrentUser();
    
    if (!user) {
      navigate('/login');
      return;
    }
    
    setCurrentUser(user);
    
    const items = panierService.getPanier();
    if (items.length === 0) {
      navigate('/panier');
      return;
    }
    
    setPanier(items);

    const loadAdresses = async () => {
      try {
        const data = await adresseLivraisonService.getAdressesByUser(user.id);
        setAdresses(data);
        
        // Sélectionner l'adresse par défaut automatiquement
        const adresseParDefaut = data.find(a => a.parDefaut);
        if (adresseParDefaut) {
          setSelectedAdresseId(adresseParDefaut.id);
        } else if (data.length > 0) {
          setSelectedAdresseId(data[0].id);
        } else {
          // Aucune adresse, afficher le formulaire de création
          setShowNewAdresseForm(true);
        }
      } catch (error) {
        console.error('Erreur lors du chargement des adresses:', error);
      }
    };

    loadAdresses();
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let adresseLivraisonId = selectedAdresseId;

    // Si nouvelle adresse, la créer d'abord
    if (showNewAdresseForm) {
      if (!formData.adresseComplete || !formData.ville || !formData.telephone) {
        alert('Veuillez remplir toutes les informations de livraison');
        return;
      }

      try {
        const nouvelleAdresse = await adresseLivraisonService.creerAdresse(currentUser.id, {
          adresseComplete: formData.adresseComplete,
          ville: formData.ville,
          telephone: formData.telephone,
          instructionsLivraison: formData.instructionsLivraison,
          parDefaut: formData.parDefaut || adresses.length === 0, // Par défaut si première adresse
        });
        adresseLivraisonId = nouvelleAdresse.id;
      } catch (error) {
        console.error('Erreur lors de la création de l\'adresse:', error);
        alert('Erreur lors de la création de l\'adresse: ' + (error.message || 'Erreur inconnue'));
        return;
      }
    } else if (!adresseLivraisonId) {
      alert('Veuillez sélectionner une adresse de livraison');
      return;
    }

    setLoading(true);

    try {
      // Préparer les lignes de commande
      const lignes = panier.map(item => ({
        produitId: item.produit.id,
        quantite: item.quantite
      }));

      // Créer la commande avec l'ID de l'adresse
      const commandeData = {
        userId: currentUser.id,
        modePaiement: formData.modePaiement,
        statut: 'PAYEE', // Statut initial : paiement déjà effectué
        adresseLivraisonId, // Envoyer l'ID de l'adresse au lieu des infos en texte
        lignes
      };

      const commande = await commandeService.createCommande(commandeData);
      
      // Vider le panier
      panierService.clearPanier();
      
      // Rediriger vers la page de confirmation
      navigate('/commande-confirmation', { 
        state: { commande } 
      });
      
    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      alert('Erreur lors de la validation de la commande: ' + (error.message || 'Erreur inconnue'));
    } finally {
      setLoading(false);
    }
  };

  const total = panierService.getTotal();
  const itemCount = panierService.getItemCount();

  const modesPaiement = [
    { value: 'CARTE_CREDIT', label: '💳 Carte de crédit', icon: '💳' },
    { value: 'MOBILE_MONEY', label: '📱 Mobile Money', icon: '📱' },
    { value: 'Orange_Money', label: '🟠 Orange Money', icon: '🟠' },
    { value: 'Wave', label: '🌊 Wave', icon: '🌊' },
    { value: 'PAYPAL', label: 'PayPal', icon: '💙' },
    { value: 'Espèces', label: '💵 Espèces (à la livraison)', icon: '💵' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
          🛍️ Finaliser ma commande
        </h1>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire de livraison et paiement */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informations de livraison */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                  📦 Adresse de livraison
                </h2>
                {adresses.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowNewAdresseForm(!showNewAdresseForm)}
                    className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    {showNewAdresseForm ? '← Utiliser une adresse existante' : '+ Nouvelle adresse'}
                  </button>
                )}
              </div>
              
              {!showNewAdresseForm && adresses.length > 0 ? (
                /* Sélectionner une adresse existante */
                <div className="space-y-3">
                  {adresses.map((adresse) => (
                    <label
                      key={adresse.id}
                      className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedAdresseId === adresse.id
                          ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="adresseSelection"
                        value={adresse.id}
                        checked={selectedAdresseId === adresse.id}
                        onChange={() => setSelectedAdresseId(adresse.id)}
                        className="mt-1 w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="ml-3 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-white">
                            {adresse.ville}
                          </p>
                          {adresse.parDefaut && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400 text-xs rounded-full">
                              Par défaut
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {adresse.adresseComplete}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                          📞 {adresse.telephone}
                        </p>
                        {adresse.instructionsLivraison && (
                          <p className="text-sm text-gray-500 dark:text-gray-500 mt-1 italic">
                            💬 {adresse.instructionsLivraison}
                          </p>
                        )}
                      </div>
                    </label>
                  ))}
                </div>
              ) : (
                /* Formulaire nouvelle adresse */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Adresse complète *
                    </label>
                    <input
                      type="text"
                      name="adresseComplete"
                      value={formData.adresseComplete}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: 123 Avenue de la République"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Ville *
                    </label>
                    <input
                      type="text"
                      name="ville"
                      value={formData.ville}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: Dakar"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Téléphone *
                    </label>
                    <input
                      type="tel"
                      name="telephone"
                      value={formData.telephone}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: +221 77 123 45 67"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Instructions de livraison (optionnel)
                    </label>
                    <textarea
                      name="instructionsLivraison"
                      value={formData.instructionsLivraison}
                      onChange={handleChange}
                      rows="3"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                      placeholder="Ex: Sonner à l'interphone, laisser devant la porte..."
                    />
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      name="parDefaut"
                      checked={formData.parDefaut}
                      onChange={(e) => setFormData(prev => ({ ...prev, parDefaut: e.target.checked }))}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 rounded"
                    />
                    <label className="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Définir comme adresse par défaut
                    </label>
                  </div>
                </div>
              )}
            </div>

            {/* Mode de paiement */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                💳 Mode de paiement
              </h2>
              
              <div className="space-y-3">
                {modesPaiement.map((mode) => (
                  <label
                    key={mode.value}
                    className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                      formData.modePaiement === mode.value
                        ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-indigo-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="modePaiement"
                      value={mode.value}
                      checked={formData.modePaiement === mode.value}
                      onChange={handleChange}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="ml-3 text-lg">{mode.icon}</span>
                    <span className="ml-2 text-gray-900 dark:text-white font-medium">
                      {mode.label}
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                <p className="text-sm text-blue-800 dark:text-blue-400">
                  ℹ️ <strong>Mode fictif :</strong> Le paiement est simulé à des fins de démonstration. 
                  Aucune transaction réelle ne sera effectuée.
                </p>
              </div>
            </div>
          </div>

          {/* Résumé de commande */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                Récapitulatif
              </h2>

              {/* Articles */}
              <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                {panier.map((item) => (
                  <div key={item.produit.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="text-gray-900 dark:text-white font-medium">
                        {item.produit.nom}
                      </p>
                      <p className="text-gray-500 dark:text-gray-400">
                        Qté: {item.quantite} × {item.produit.prix?.toLocaleString()} FCFA
                      </p>
                    </div>
                    <p className="text-gray-900 dark:text-white font-semibold">
                      {(item.produit.prix * item.quantite).toLocaleString()} FCFA
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Sous-total ({itemCount} articles)</span>
                  <span>{total.toLocaleString()} FCFA</span>
                </div>
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>Livraison</span>
                  <span className="text-green-600 font-semibold">Gratuite</span>
                </div>
                <div className="border-t border-gray-200 dark:border-gray-700 pt-2">
                  <div className="flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                    <span>Total</span>
                    <span>{total.toLocaleString()} FCFA</span>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {loading ? '⏳ Traitement en cours...' : '✅ Confirmer la commande'}
              </button>

              <button
                type="button"
                onClick={() => navigate('/panier')}
                className="w-full mt-3 px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 font-semibold transition-colors"
              >
                ← Retour au panier
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
