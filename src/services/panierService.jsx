/**
 * Service pour gérer le panier côté client (localStorage)
 */

const PANIER_STORAGE_KEY = 'shopping_cart';

const panierService = {
  /**
   * Récupérer le panier depuis localStorage
   * @returns {Array} Liste des items du panier
   */
  getPanier: () => {
    try {
      const panier = localStorage.getItem(PANIER_STORAGE_KEY);
      return panier ? JSON.parse(panier) : [];
    } catch (error) {
      console.error('Erreur lors de la récupération du panier:', error);
      return [];
    }
  },

  /**
   * Ajouter un produit au panier
   * @param {Object} produit - Produit à ajouter
   * @param {number} quantite - Quantité à ajouter (défaut: 1)
   * @returns {Array} Panier mis à jour
   */
  addToPanier: (produit, quantite = 1) => {
    try {
      const panier = panierService.getPanier();
      
      // Vérifier si le produit existe déjà
      const existingItemIndex = panier.findIndex(item => item.produit.id === produit.id);
      
      if (existingItemIndex !== -1) {
        // Augmenter la quantité
        panier[existingItemIndex].quantite += quantite;
      } else {
        // Ajouter un nouvel item
        panier.push({
          produit,
          quantite,
          dateAjout: new Date().toISOString(),
        });
      }
      
      localStorage.setItem(PANIER_STORAGE_KEY, JSON.stringify(panier));
      return panier;
    } catch (error) {
      console.error('Erreur lors de l\'ajout au panier:', error);
      throw error;
    }
  },

  /**
   * Mettre à jour la quantité d'un produit dans le panier
   * @param {number} produitId - ID du produit
   * @param {number} quantite - Nouvelle quantité
   * @returns {Array} Panier mis à jour
   */
  updateQuantite: (produitId, quantite) => {
    try {
      const panier = panierService.getPanier();
      const itemIndex = panier.findIndex(item => item.produit.id === produitId);
      
      if (itemIndex !== -1) {
        if (quantite <= 0) {
          // Supprimer l'item si quantité <= 0
          panier.splice(itemIndex, 1);
        } else {
          panier[itemIndex].quantite = quantite;
        }
        
        localStorage.setItem(PANIER_STORAGE_KEY, JSON.stringify(panier));
      }
      
      return panier;
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la quantité:', error);
      throw error;
    }
  },

  /**
   * Retirer un produit du panier
   * @param {number} produitId - ID du produit à retirer
   * @returns {Array} Panier mis à jour
   */
  removeFromPanier: (produitId) => {
    try {
      const panier = panierService.getPanier();
      const updatedPanier = panier.filter(item => item.produit.id !== produitId);
      
      localStorage.setItem(PANIER_STORAGE_KEY, JSON.stringify(updatedPanier));
      return updatedPanier;
    } catch (error) {
      console.error('Erreur lors de la suppression du panier:', error);
      throw error;
    }
  },

  /**
   * Vider le panier
   * @returns {Array} Panier vide
   */
  clearPanier: () => {
    try {
      localStorage.removeItem(PANIER_STORAGE_KEY);
      return [];
    } catch (error) {
      console.error('Erreur lors du vidage du panier:', error);
      throw error;
    }
  },

  /**
   * Obtenir le nombre total d'items dans le panier
   * @returns {number} Nombre total d'items
   */
  getItemCount: () => {
    const panier = panierService.getPanier();
    return panier.reduce((total, item) => total + item.quantite, 0);
  },

  /**
   * Calculer le total du panier
   * @returns {number} Total en FCFA
   */
  getTotal: () => {
    const panier = panierService.getPanier();
    return panier.reduce((total, item) => total + (item.produit.prix * item.quantite), 0);
  },

  /**
   * Vérifier si un produit est dans le panier
   * @param {number} produitId - ID du produit
   * @returns {boolean}
   */
  isInPanier: (produitId) => {
    const panier = panierService.getPanier();
    return panier.some(item => item.produit.id === produitId);
  },

  /**
   * Obtenir la quantité d'un produit dans le panier
   * @param {number} produitId - ID du produit
   * @returns {number} Quantité (0 si pas dans le panier)
   */
  getProductQuantity: (produitId) => {
    const panier = panierService.getPanier();
    const item = panier.find(item => item.produit.id === produitId);
    return item ? item.quantite : 0;
  },
};

export default panierService;
