import apiClient from './api.jsx';

const ADRESSE_API_PATH = '/api/adresses-livraison';

/**
 * Service pour gérer les adresses de livraison
 */
const adresseLivraisonService = {
  /**
   * Créer une nouvelle adresse de livraison
   * @param {number} userId - ID de l'utilisateur
   * @param {Object} adresseData - Données de l'adresse
   * @param {string} adresseData.adresseComplete - Adresse complète
   * @param {string} adresseData.ville - Ville
   * @param {string} adresseData.telephone - Téléphone
   * @param {string} adresseData.instructionsLivraison - Instructions (optionnel)
   * @param {boolean} adresseData.parDefaut - Définir comme adresse par défaut
   * @returns {Promise<Object>} AdresseLivraisonResponseDTO
   */
  creerAdresse: async (userId, adresseData) => {
    try {
      const response = await apiClient.post(`${ADRESSE_API_PATH}/user/${userId}`, adresseData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'adresse:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Modifier une adresse de livraison
   * @param {number} adresseId - ID de l'adresse
   * @param {Object} adresseData - Nouvelles données
   * @returns {Promise<Object>} AdresseLivraisonResponseDTO
   */
  modifierAdresse: async (adresseId, adresseData) => {
    try {
      const response = await apiClient.put(`${ADRESSE_API_PATH}/${adresseId}`, adresseData);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la modification de l'adresse ${adresseId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Supprimer une adresse de livraison
   * @param {number} adresseId - ID de l'adresse
   * @returns {Promise<void>}
   */
  supprimerAdresse: async (adresseId) => {
    try {
      await apiClient.delete(`${ADRESSE_API_PATH}/${adresseId}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'adresse ${adresseId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer une adresse par son ID
   * @param {number} adresseId - ID de l'adresse
   * @returns {Promise<Object>} AdresseLivraisonResponseDTO
   */
  getAdresseById: async (adresseId) => {
    try {
      const response = await apiClient.get(`${ADRESSE_API_PATH}/${adresseId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'adresse ${adresseId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer toutes les adresses d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Array>} Liste des AdresseLivraisonResponseDTO
   */
  getAdressesByUser: async (userId) => {
    try {
      const response = await apiClient.get(`${ADRESSE_API_PATH}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des adresses de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer l'adresse par défaut d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Object|null>} AdresseLivraisonResponseDTO ou null
   */
  getAdresseParDefaut: async (userId) => {
    try {
      const response = await apiClient.get(`${ADRESSE_API_PATH}/user/${userId}/par-defaut`);
      return response.data;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      console.error(`Erreur lors de la récupération de l'adresse par défaut de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Définir une adresse comme adresse par défaut
   * @param {number} adresseId - ID de l'adresse
   * @returns {Promise<Object>} AdresseLivraisonResponseDTO
   */
  definirCommeParDefaut: async (adresseId) => {
    try {
      const response = await apiClient.patch(`${ADRESSE_API_PATH}/${adresseId}/par-defaut`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la définition de l'adresse ${adresseId} comme défaut:`, error);
      throw error.response?.data || error.message;
    }
  },
};

export default adresseLivraisonService;
