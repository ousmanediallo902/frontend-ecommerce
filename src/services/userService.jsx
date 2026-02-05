import apiClient from './api.jsx';

const USER_API_PATH = '/api/users';

/**
 * Service pour gérer les opérations CRUD sur les utilisateurs
 */
const userService = {
  /**
   * Créer un nouvel utilisateur
   * @param {Object} userCreateDTO - Données de création de l'utilisateur
   * @param {string} userCreateDTO.nom - Nom de l'utilisateur
   * @param {string} userCreateDTO.email - Email de l'utilisateur
   * @param {string} userCreateDTO.motDePasse - Mot de passe
   * @param {string} userCreateDTO.telephone - Numéro de téléphone sénégalais
   * @param {string} userCreateDTO.pays - Pays
   * @param {string} userCreateDTO.region - Région
   * @param {string} userCreateDTO.departement - Département
   * @param {string} userCreateDTO.role - Role (ADMIN, CLIENT, USER)
   * @returns {Promise<Object>} UserDTO créé
   */
  createUser: async (userCreateDTO) => {
    try {
      const response = await apiClient.post(USER_API_PATH, userCreateDTO);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la création de l\'utilisateur:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer un utilisateur par son ID
   * @param {number} id - ID de l'utilisateur
   * @returns {Promise<Object>} UserDTO
   */
  getUserById: async (id) => {
    try {
      const response = await apiClient.get(`${USER_API_PATH}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la récupération de l'utilisateur ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer tous les utilisateurs
   * @returns {Promise<Array>} Liste des UserDTO
   */
  getAllUsers: async () => {
    try {
      const response = await apiClient.get(USER_API_PATH);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la récupération des utilisateurs:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Mettre à jour un utilisateur
   * @param {number} id - ID de l'utilisateur à modifier
   * @param {Object} userDTO - Données de mise à jour
   * @param {string} userDTO.nom - Nom
   * @param {string} userDTO.email - Email
   * @param {string} userDTO.telephone - Téléphone
   * @param {string} userDTO.pays - Pays
   * @param {string} userDTO.region - Région
   * @param {string} userDTO.departement - Département
   * @param {string} userDTO.role - Role
   * @returns {Promise<Object>} UserDTO mis à jour
   */
  updateUser: async (id, userDTO) => {
    try {
      const response = await apiClient.put(`${USER_API_PATH}/${id}`, userDTO);
      return response.data;
    } catch (error) {
      console.error(`Erreur lors de la mise à jour de l'utilisateur ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Supprimer un utilisateur
   * @param {number} id - ID de l'utilisateur à supprimer
   * @returns {Promise<void>}
   */
  deleteUser: async (id) => {
    try {
      await apiClient.delete(`${USER_API_PATH}/${id}`);
    } catch (error) {
      console.error(`Erreur lors de la suppression de l'utilisateur ${id}:`, error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Récupérer les utilisateurs par rôle
   * @param {string} role - ADMIN, CLIENT ou USER
   * @returns {Promise<Array>} Liste des utilisateurs filtrés
   */
  getUsersByRole: async (role) => {
    try {
      const allUsers = await userService.getAllUsers();
      return allUsers.filter(user => user.role === role);
    } catch (error) {
      console.error(`Erreur lors de la récupération des utilisateurs avec le rôle ${role}:`, error);
      throw error;
    }
  },
};

export default userService;
