import apiClient from './api.jsx';

const PRODUIT_API_PATH = '/api/produits';
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8089';

/**
 * Normaliser l'URL de l'image
 * @param {string} imageUrl - URL de l'image retournée par le backend
 * @returns {string} URL complète de l'image
 */
const normalizeImageUrl = (imageUrl) => {
  if (!imageUrl) return null;
  
  // Si l'URL est déjà complète (commence par http), la retourner telle quelle
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  
  // Si l'URL commence par /, ajouter le base URL
  if (imageUrl.startsWith('/')) {
    return `${API_BASE_URL}${imageUrl}`;
  }
  
  // Sinon, construire l'URL complète
  return `${API_BASE_URL}/${imageUrl}`;
};

/**
 * Service pour gérer les opérations CRUD sur les produits
 */
const produitService = {
  /**
   * Créer un nouveau produit avec image
   * @param {Object} produitData - Données du produit
   * @param {File} imageFile - Fichier image (optionnel)
   * @returns {Promise<Object>} ProduitResponseDTO
   */
  createProduit: async (produitData, imageFile) => {
    try {
      const formData = new FormData();
      
      // Ajouter les données du produit en JSON
      formData.append('produit', JSON.stringify(produitData));
      
      // Ajouter l'image si présente
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await apiClient.post(PRODUIT_API_PATH, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Normaliser l'URL de l'image dans la réponse
      const produit = response.data;
      if (produit.imageUrl) {
        produit.imageUrl = normalizeImageUrl(produit.imageUrl);
      }
      
      return produit;
    } catch (error) {
      console.error('Erreur lors de la création du produit:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer un produit par son ID
   * @param {number} id - ID du produit
   * @returns {Promise<Object>} ProduitResponseDTO
   */
  getProduitById: async (id) => {
    try {
      const response = await apiClient.get(`${PRODUIT_API_PATH}/${id}`);
      const produit = response.data;
      
      // Normaliser l'URL de l'image
      if (produit.imageUrl) {
        produit.imageUrl = normalizeImageUrl(produit.imageUrl);
      }
      
      return produit;
    } catch (error) {
      console.error(`Erreur lors de la récupération du produit ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer tous les produits
   * @returns {Promise<Array>} Liste des ProduitResponseDTO
   */
  getAllProduits: async () => {
    try {
      const response = await apiClient.get(PRODUIT_API_PATH);
      const produits = response.data;
      
      // Normaliser les URLs des images pour tous les produits
      return produits.map(produit => ({
        ...produit,
        imageUrl: produit.imageUrl ? normalizeImageUrl(produit.imageUrl) : null
      }));
    } catch (error) {
      console.error('Erreur lors de la récupération des produits:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Mettre à jour un produit
   * @param {number} id - ID du produit à modifier
   * @param {Object} produitData - Données de mise à jour
   * @param {File} imageFile - Nouveau fichier image (optionnel)
   * @returns {Promise<Object>} ProduitResponseDTO mis à jour
   */
  updateProduit: async (id, produitData, imageFile) => {
    try {
      const formData = new FormData();
      
      // Ajouter les données du produit
      formData.append('produit', JSON.stringify(produitData));
      
      // Ajouter l'image si présente
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await apiClient.put(`${PRODUIT_API_PATH}/${id}`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      // Normaliser l'URL de l'image dans la réponse
      const produit = response.data;
      if (produit.imageUrl) {
        produit.imageUrl = normalizeImageUrl(produit.imageUrl);
      }
      
      return produit;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour du produit ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Supprimer un produit
   * @param {number} id - ID du produit à supprimer
   * @returns {Promise<void>}
   */
  deleteProduit: async (id) => {
    try {
      await apiClient.delete(`${PRODUIT_API_PATH}/${id}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression du produit ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les produits par catégorie (ID)
   * @param {number} categorieId - ID de la catégorie
   * @returns {Promise<Array>} Liste des produits
   */
  getProduitsByCategorieId: async (categorieId) => {
    try {
      const response = await apiClient.get(`${PRODUIT_API_PATH}/categorie/${categorieId}`);
      const produits = response.data;
      
      // Normaliser les URLs des images
      return produits.map(produit => ({
        ...produit,
        imageUrl: produit.imageUrl ? normalizeImageUrl(produit.imageUrl) : null
      }));
    } catch (error) {
      console.error(`Erreur lors de la récupération des produits de la catégorie ${categorieId}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les produits par nom de catégorie
   * @param {string} categorieNom - Nom de la catégorie
   * @returns {Promise<Array>} Liste des produits
   */
  getProduitsByCategorieNom: async (categorieNom) => {
    try {
      const response = await apiClient.get(`${PRODUIT_API_PATH}/categorie/nom/${categorieNom}`);
      const produits = response.data;
      
      // Normaliser les URLs des images
      return produits.map(produit => ({
        ...produit,
        imageUrl: produit.imageUrl ? normalizeImageUrl(produit.imageUrl) : null
      }));
    } catch (error) {
      console.error(`Erreur lors de la récupération des produits de la catégorie ${categorieNom}:`, error);
      throw error.response?.data || error.message;
    }
  },
};

export default produitService;
