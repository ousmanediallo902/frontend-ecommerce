import apiClient from './api.jsx';

const COMMANDE_API_PATH = '/api/commandes';

/**
 * Service pour gérer les commandes
 */
const commandeService = {
  /**
   * Créer une nouvelle commande
   * @param {Object} commandeData - Données de la commande
   * @param {number} commandeData.userId - ID de l'utilisateur
   * @param {string} commandeData.modePaiement - Mode de paiement
   * @param {string} commandeData.informationsLivraison - Informations de livraison
   * @param {Array} commandeData.lignes - Liste des lignes de commande [{produitId, quantite}]
   * @returns {Promise<Object>} CommandeResponseDTO
   */
  createCommande: async (commandeData) => {
    try {
      const response = await apiClient.post(COMMANDE_API_PATH, commandeData);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de la commande:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer une commande par son ID
   * @param {number} id - ID de la commande
   * @returns {Promise<Object>} CommandeResponseDTO
   */
  getCommandeById: async (id) => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de la commande ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer toutes les commandes
   * @returns {Promise<Array>} Liste des CommandeResponseDTO
   */
  getAllCommandes: async () => {
    try {
      const response = await apiClient.get(COMMANDE_API_PATH);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des commandes:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les commandes d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<Array>} Liste des commandes
   */
  getCommandesByUser: async (userId) => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des commandes de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les commandes par statut
   * @param {string} statut - Statut (EN_COURS, LIVREE, ANNULEE)
   * @returns {Promise<Array>} Liste des commandes
   */
  getCommandesByStatut: async (statut) => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/statut/${statut}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération des commandes avec statut ${statut}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer le chiffre d'affaires total
   * @returns {Promise<number>} Montant total
   */
  getChiffreAffairesTotal: async () => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/stats/chiffre-affaires`);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération du chiffre d\'affaires:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer le chiffre d'affaires d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<number>} Montant total
   */
  getChiffreAffairesByUser: async (userId) => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/stats/chiffre-affaires/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération du CA de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Compter les commandes d'un utilisateur
   * @param {number} userId - ID de l'utilisateur
   * @returns {Promise<number>} Nombre de commandes
   */
  countCommandesByUser: async (userId) => {
    try {
      const response = await apiClient.get(`${COMMANDE_API_PATH}/stats/count/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du comptage des commandes de l'utilisateur ${userId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Télécharger une facture PDF
   * @param {number} factureId - ID de la facture
   * @returns {Promise<Blob>} Fichier PDF
   */
  downloadFacture: async (factureId) => {
    try {
      const response = await apiClient.get(`/api/factures/factures/${factureId}/download`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du téléchargement de la facture ${factureId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Changer le statut d'une commande (Admin ou Client avec restrictions)
   * @param {number} commandeId - ID de la commande
   * @param {string} nouveauStatut - Nouveau statut
   * @returns {Promise<Object>} Commande mise à jour
   */
  updateStatut: async (commandeId, nouveauStatut) => {
    try {
      const response = await apiClient.patch(`${COMMANDE_API_PATH}/${commandeId}/statut`, null, {
        params: { statut: nouveauStatut }
      });
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du statut:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Marquer une commande comme payée (Admin uniquement)
   */
  marquerCommePayee: async (commandeId) => {
    try {
      const response = await apiClient.patch(`${COMMANDE_API_PATH}/${commandeId}/statut/payee`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du marquage comme payée:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Marquer une commande en livraison (Admin uniquement)
   */
  marquerEnLivraison: async (commandeId) => {
    try {
      const response = await apiClient.patch(`${COMMANDE_API_PATH}/${commandeId}/statut/en-livraison`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du marquage en livraison:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Marquer une commande comme livrée
   */
  marquerCommeLivree: async (commandeId) => {
    try {
      const response = await apiClient.patch(`${COMMANDE_API_PATH}/${commandeId}/statut/livree`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors du marquage comme livrée:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Annuler une commande
   */
  annulerCommande: async (commandeId) => {
    try {
      const response = await apiClient.patch(`${COMMANDE_API_PATH}/${commandeId}/statut/annulee`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de l'annulation:`, error);
      throw error.response?.data || error.message;
    }
  },
};

export default commandeService;
