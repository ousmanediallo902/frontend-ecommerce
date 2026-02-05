import { useState } from 'react';
import { produitService } from '../services';

/**
 * Hook personnalisé pour gérer les opérations sur les produits
 */
export function useProduits() {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Charger tous les produits
  const loadProduits = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await produitService.getAllProduits();
      setProduits(data);
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Créer un produit
  const createProduit = async (produitData, imageFile) => {
    setLoading(true);
    setError(null);
    try {
      const newProduit = await produitService.createProduit(produitData, imageFile);
      setProduits(prev => [...prev, newProduit]);
      return newProduit;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Mettre à jour un produit
  const updateProduit = async (id, produitData, imageFile) => {
    setLoading(true);
    setError(null);
    try {
      const updatedProduit = await produitService.updateProduit(id, produitData, imageFile);
      setProduits(prev => prev.map(p => p.id === id ? updatedProduit : p));
      return updatedProduit;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un produit
  const deleteProduit = async (id) => {
    setLoading(true);
    setError(null);
    try {
      await produitService.deleteProduit(id);
      setProduits(prev => prev.filter(p => p.id !== id));
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Récupérer un produit par ID
  const getProduitById = async (id) => {
    setLoading(true);
    setError(null);
    try {
      const produit = await produitService.getProduitById(id);
      return produit;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Récupérer les produits par catégorie
  const getProduitsByCategorie = async (categorieId) => {
    setLoading(true);
    setError(null);
    try {
      const data = await produitService.getProduitsByCategorieId(categorieId);
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return {
    produits,
    loading,
    error,
    loadProduits,
    createProduit,
    updateProduit,
    deleteProduit,
    getProduitById,
    getProduitsByCategorie,
  };
}
