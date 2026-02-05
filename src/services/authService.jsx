import apiClient from './api.jsx';

const AUTH_API_PATH = '/api/auth';

/**
 * Service pour gérer l'authentification (login, register)
 */
const authService = {
  /**
   * Inscription d'un nouvel utilisateur
   * @param {Object} userCreateDTO - Données d'inscription
   * @param {string} userCreateDTO.nom - Nom de l'utilisateur
   * @param {string} userCreateDTO.email - Email
   * @param {string} userCreateDTO.motDePasse - Mot de passe
   * @param {string} userCreateDTO.telephone - Numéro de téléphone sénégalais
   * @param {string} userCreateDTO.pays - Pays
   * @param {string} userCreateDTO.region - Région
   * @param {string} userCreateDTO.departement - Département
   * @param {string} userCreateDTO.role - Role (ADMIN, CLIENT, USER)
   * @returns {Promise<Object>} User créé
   */
  register: async (userCreateDTO) => {
    try {
      const response = await apiClient.post(`${AUTH_API_PATH}/register`, userCreateDTO);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de l\'inscription:', error);
      throw error.response?.data || error.message;
    }
  },

  /**
   * Connexion d'un utilisateur
   * @param {string} email - Email de l'utilisateur
   * @param {string} motDePasse - Mot de passe
   * @returns {Promise<Object>} Objet contenant le token JWT et les infos user
   */
  login: async (email, motDePasse) => {
    try {
      const response = await apiClient.post(`${AUTH_API_PATH}/login`, {
        email,
        motDePasse,
      });

      const { token, user } = response.data;

      // Stocker le token et les infos utilisateur
      if (token) {
        localStorage.setItem('authToken', token);
      }
      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      return response.data;
    } catch (error) {
      console.error('Erreur lors de la connexion:', error);
      
      // Gérer les erreurs spécifiques
      if (error.response?.status === 401) {
        throw new Error('Email ou mot de passe incorrect');
      }
      
      throw error.response?.data?.message || 'Erreur lors de la connexion';
    }
  },

  /**
   * Déconnexion de l'utilisateur
   */
  logout: () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
  },

  /**
   * Vérifier si l'utilisateur est connecté
   * @returns {boolean}
   */
  isAuthenticated: () => {
    const token = localStorage.getItem('authToken');
    return !!token;
  },

  /**
   * Récupérer l'utilisateur connecté depuis le localStorage
   * @returns {Object|null} User ou null
   */
  getCurrentUser: () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  /**
   * Récupérer le token JWT
   * @returns {string|null}
   */
  getToken: () => {
    return localStorage.getItem('authToken');
  },

  /**
   * Vérifier si l'utilisateur a un rôle spécifique
   * @param {string} role - ADMIN, CLIENT ou USER
   * @returns {boolean}
   */
  hasRole: (role) => {
    const user = authService.getCurrentUser();
    return user?.role === role;
  },

  /**
   * Vérifier si l'utilisateur est admin
   * @returns {boolean}
   */
  isAdmin: () => {
    return authService.hasRole('ADMIN');
  },

  /**
   * Vérifier si l'utilisateur est client
   * @returns {boolean}
   */
  isClient: () => {
    return authService.hasRole('CLIENT');
  },

  /**
   * Vérifier si l'utilisateur est user
   * @returns {boolean}
   */
  isUser: () => {
    return authService.hasRole('USER');
  },
};

export default authService;
