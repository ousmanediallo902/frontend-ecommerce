import apiClient from './api.jsx';

const COMMENTAIRE_API_PATH = '/api/commentaires';

/**
 * Service pour gérer les commentaires sur les produits
 */
const commentaireService = {
  /**
   * Créer un nouveau commentaire
   * @param {Object} commentaireData - Données du commentaire
   * @param {string} commentaireData.contenu - Contenu du commentaire
   * @param {number} commentaireData.note - Note de 1 à 5
   * @param {number} commentaireData.userId - ID de l'utilisateur
   * @param {number} commentaireData.produitId - ID du produit
   * @returns {Promise<Object>} CommentaireResponseDTO
   */
  createCommentaire: async (commentaireData) => {
    try {
      const response = await apiClient.post(COMMENTAIRE_API_PATH, commentaireData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création du commentaire:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer un commentaire par son ID
   * @param {number} id - ID du commentaire
   * @returns {Promise<Object>} CommentaireResponseDTO
   */
  getCommentaireById: async (id) => {
    try {
      const response = await apiClient.get(`${COMMENTAIRE_API_PATH}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du commentaire ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer tous les commentaires
   * @returns {Promise<Array>} Liste des CommentaireResponseDTO
   */
  getAllCommentaires: async () => {
    try {
      const response = await apiClient.get(COMMENTAIRE_API_PATH);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des commentaires:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Mettre à jour un commentaire
   * @param {number} id - ID du commentaire à modifier
   * @param {Object} commentaireData - Nouvelles données
   * @returns {Promise<Object>} CommentaireResponseDTO mis à jour
   */
  updateCommentaire: async (id, commentaireData) => {
    try {
      const response = await apiClient.put(`${COMMENTAIRE_API_PATH}/${id}`, commentaireData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du commentaire ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Supprimer un commentaire
   * @param {number} id - ID du commentaire à supprimer
   * @returns {Promise<void>}
   */
  deleteCommentaire: async (id) => {
    try {
      await apiClient.delete(`${COMMENTAIRE_API_PATH}/${id}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression du commentaire ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les commentaires d'un produit
   * @param {number} produitId - ID du produit
   * @returns {Promise<Array>} Liste des commentaires du produit
   */
  getCommentairesByProduit: async (produitId) => {
    try {
      const response = await apiClient.get(`${COMMENTAIRE_API_PATH}/produit/${produitId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des commentaires du produit ${produitId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les commentaires d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Array>} Liste des commentaires de l'utilisateur
   */
  getCommentairesByUser: async (userId) => {
    try {
      const response = await apiClient.get(`${COMMENTAIRE_API_PATH}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des commentaires de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },
};

export default commentaireService;
