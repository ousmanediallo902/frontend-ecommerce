import { useState, useEffect } from 'react';
import { panierService } from '../services';

/**
 * Hook personnalisé pour gérer le panier
 * @returns {Object} État et fonctions de gestion du panier
 */
export default function usePanier() {
  const [panier, setPanier] = useState([]);
  const [itemCount, setItemCount] = useState(0);
  const [total, setTotal] = useState(0);

  /**
   * Charger le panier depuis localStorage
   */
  const loadPanier = () => {
    const items = panierService.getPanier();
    setPanier(items);
    setItemCount(panierService.getItemCount());
    setTotal(panierService.getTotal());
  };

  /**
   * Ajouter un produit au panier
   */
  const addToPanier = (produit, quantite = 1) => {
    try {
      panierService.addToPanier(produit, quantite);
      loadPanier();
      return true;
    } catch (error) {
      console.error('Erreur ajout au panier:', error);
      return false;
    }
  };

  /**
   * Mettre à jour la quantité d'un produit
   */
  const updateQuantite = (produitId, quantite) => {
    try {
      panierService.updateQuantite(produitId, quantite);
      loadPanier();
      return true;
    } catch (error) {
      console.error('Erreur mise à jour quantité:', error);
      return false;
    }
  };

  /**
   * Retirer un produit du panier
   */
  const removeFromPanier = (produitId) => {
    try {
      panierService.removeFromPanier(produitId);
      loadPanier();
      return true;
    } catch (error) {
      console.error('Erreur suppression du panier:', error);
      return false;
    }
  };

  /**
   * Vider le panier
   */
  const clearPanier = () => {
    try {
      panierService.clearPanier();
      loadPanier();
      return true;
    } catch (error) {
      console.error('Erreur vidage du panier:', error);
      return false;
    }
  };

  /**
   * Vérifier si un produit est dans le panier
   */
  const isInPanier = (produitId) => {
    return panierService.isInPanier(produitId);
  };

  /**
   * Obtenir la quantité d'un produit dans le panier
   */
  const getProductQuantity = (produitId) => {
    return panierService.getProductQuantity(produitId);
  };

  // Charger le panier au montage du composant
  useEffect(() => {
    loadPanier();
  }, []);

  return {
    panier,
    itemCount,
    total,
    addToPanier,
    updateQuantite,
    removeFromPanier,
    clearPanier,
    isInPanier,
    getProductQuantity,
    loadPanier,
  };
}
