import { useState, useEffect } from 'react';
import { commentaireService } from '../services';

/**
 * Hook personnalisé pour gérer les commentaires
 * @param {number} produitId - ID du produit pour filtrer les commentaires
 * @returns {Object} État et fonctions de gestion des commentaires
 */
export default function useCommentaires(produitId = null) {
  const [commentaires, setCommentaires] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Charger les commentaires
   */
  const loadCommentaires = async () => {
    try {
      setLoading(true);
      setError(null);
      
      let data;
      if (produitId) {
        data = await commentaireService.getCommentairesByProduit(produitId);
      } else {
        data = await commentaireService.getAllCommentaires();
      }
      
      setCommentaires(data);
    } catch (err) {
      setError(err.message || 'Erreur lors du chargement des commentaires');
      console.error('Erreur chargement commentaires:', err);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Créer un nouveau commentaire
   */
  const createCommentaire = async (commentaireData) => {
    try {
      setLoading(true);
      setError(null);
      
      const newCommentaire = await commentaireService.createCommentaire(commentaireData);
      setCommentaires([newCommentaire, ...commentaires]);
      
      return newCommentaire;
    } catch (err) {
      setError(err.message || 'Erreur lors de la création du commentaire');
      console.error('Erreur création commentaire:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Mettre à jour un commentaire
   */
  const updateCommentaire = async (id, commentaireData) => {
    try {
      setLoading(true);
      setError(null);
      
      const updatedCommentaire = await commentaireService.updateCommentaire(id, commentaireData);
      setCommentaires(
        commentaires.map((c) => (c.id === id ? updatedCommentaire : c))
      );
      
      return updatedCommentaire;
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du commentaire');
      console.error('Erreur mise à jour commentaire:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Supprimer un commentaire
   */
  const deleteCommentaire = async (id) => {
    try {
      setLoading(true);
      setError(null);
      
      await commentaireService.deleteCommentaire(id);
      setCommentaires(commentaires.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message || 'Erreur lors de la suppression du commentaire');
      console.error('Erreur suppression commentaire:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Calculer la note moyenne
   */
  const getAverageNote = () => {
    if (commentaires.length === 0) return 0;
    const sum = commentaires.reduce((acc, c) => acc + c.note, 0);
    return (sum / commentaires.length).toFixed(1);
  };

  /**
   * Obtenir le nombre de commentaires par note
   */
  const getNoteDistribution = () => {
    const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    commentaires.forEach((c) => {
      if (c.note >= 1 && c.note <= 5) {
        distribution[c.note]++;
      }
    });
    return distribution;
  };

  // Charger les commentaires au montage du composant
  useEffect(() => {
    loadCommentaires();
  }, [produitId]);

  return {
    commentaires,
    loading,
    error,
    loadCommentaires,
    createCommentaire,
    updateCommentaire,
    deleteCommentaire,
    getAverageNote,
    getNoteDistribution,
  };
}
