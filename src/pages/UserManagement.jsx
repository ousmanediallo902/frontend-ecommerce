import { useState, useEffect } from 'react';
import { userService } from '../services';

export default function UserManagement({ darkMode }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [filterRole, setFilterRole] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Charger tous les utilisateurs
  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await userService.getAllUsers();
      setUsers(data);
    } catch (err) {
      setError('Erreur lors du chargement des utilisateurs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un utilisateur
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur ?')) {
      return;
    }

    try {
      await userService.deleteUser(id);
      setUsers(users.filter(user => user.id !== id));
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  };

  // Ouvrir le modal pour éditer
  const handleEdit = (user) => {
    setSelectedUser(user);
    setShowModal(true);
  };

  // Ouvrir le modal pour créer
  const handleCreate = () => {
    setSelectedUser(null);
    setShowModal(true);
  };

  // Fermer le modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedUser(null);
  };

  // Sauvegarder (créer ou modifier)
  const handleSave = async (userData) => {
    try {
      if (selectedUser) {
        // Modification
        const updated = await userService.updateUser(selectedUser.id, userData);
        setUsers(users.map(u => u.id === selectedUser.id ? updated : u));
      } else {
        // Création
        const newUser = await userService.createUser(userData);
        setUsers([...users, newUser]);
      }
      closeModal();
    } catch (err) {
      setError('Erreur lors de la sauvegarde');
      console.error(err);
    }
  };

  // Filtrer les utilisateurs
  const filteredUsers = users.filter(user => {
    const matchRole = filterRole === 'ALL' || user.role === filterRole;
    const matchSearch = user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                       user.email.toLowerCase().includes(searchTerm.toLowerCase());
    return matchRole && matchSearch;
  });

  // Statistiques par rôle
  const stats = {
    total: users.length,
    admin: users.filter(u => u.role === 'ADMIN').length,
    client: users.filter(u => u.role === 'CLIENT').length,
    user: users.filter(u => u.role === 'USER').length,
  };

  return (
    <div className={`p-6 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} min-h-screen`}>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Gestion des Utilisateurs</h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Gérer les comptes utilisateurs de la plateforme
        </p>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          title="Total"
          value={stats.total}
          icon="👥"
          color="blue"
          darkMode={darkMode}
        />
        <StatCard
          title="Administrateurs"
          value={stats.admin}
          icon="👨‍💼"
          color="purple"
          darkMode={darkMode}
        />
        <StatCard
          title="Clients"
          value={stats.client}
          icon="🛒"
          color="green"
          darkMode={darkMode}
        />
        <StatCard
          title="Utilisateurs"
          value={stats.user}
          icon="👤"
          color="orange"
          darkMode={darkMode}
        />
      </div>

      {/* Filtres et Actions */}
      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-4 rounded-lg shadow-md mb-6`}>
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Recherche */}
          <div className="flex-1 w-full md:w-auto">
            <input
              type="text"
              placeholder="🔍 Rechercher par nom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300'
              } focus:outline-none focus:ring-2 focus:ring-purple-500`}
            />
          </div>

          {/* Filtre par rôle */}
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            className={`px-4 py-2 rounded-lg border ${
              darkMode
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-gray-50 border-gray-300'
            } focus:outline-none focus:ring-2 focus:ring-purple-500`}
          >
            <option value="ALL">Tous les rôles</option>
            <option value="ADMIN">Administrateur</option>
            <option value="CLIENT">Client</option>
            <option value="USER">Utilisateur</option>
          </select>

          {/* Bouton Ajouter */}
          <button
            onClick={handleCreate}
            className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            ➕ Ajouter un utilisateur
          </button>
        </div>
      </div>

      {/* Tableau des utilisateurs */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="mt-4">Chargement...</p>
        </div>
      ) : (
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-md overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className={darkMode ? 'bg-gray-700' : 'bg-gray-100'}>
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Nom
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Téléphone
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Localisation
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Rôle
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? 'divide-gray-700' : 'divide-gray-200'}`}>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                      Aucun utilisateur trouvé
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className={`${
                        darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                      } transition-colors`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-medium">{user.nom}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {user.telephone}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm">
                          {user.departement}, {user.region}
                          <div className={darkMode ? 'text-gray-400' : 'text-gray-500'}>
                            {user.pays}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleEdit(user)}
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          ✏️ Modifier
                        </button>
                        <button
                          onClick={() => handleDelete(user.id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          🗑️ Supprimer
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <UserModal
          user={selectedUser}
          onClose={closeModal}
          onSave={handleSave}
          darkMode={darkMode}
        />
      )}
    </div>
  );
}

// Composant StatCard
function StatCard({ title, value, icon, color, darkMode }) {
  const colors = {
    blue: 'from-blue-500 to-blue-600',
    purple: 'from-purple-500 to-purple-600',
    green: 'from-green-500 to-green-600',
    orange: 'from-orange-500 to-orange-600',
  };

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-lg shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
            {title}
          </p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className={`text-4xl bg-gradient-to-r ${colors[color]} bg-clip-text text-transparent`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Composant RoleBadge
function RoleBadge({ role }) {
  const styles = {
    ADMIN: 'bg-purple-100 text-purple-800 border-purple-200',
    CLIENT: 'bg-green-100 text-green-800 border-green-200',
    USER: 'bg-blue-100 text-blue-800 border-blue-200',
  };

  const icons = {
    ADMIN: '👨‍💼',
    CLIENT: '🛒',
    USER: '👤',
  };

  return (
    <span className={`px-3 py-1 inline-flex items-center gap-1 text-xs leading-5 font-semibold rounded-full border ${styles[role]}`}>
      <span>{icons[role]}</span>
      {role}
    </span>
  );
}

// Composant UserModal
function UserModal({ user, onClose, onSave, darkMode }) {
  const [formData, setFormData] = useState(
    user || {
      nom: '',
      email: '',
      motDePasse: '',
      telephone: '',
      pays: 'Sénégal',
      region: '',
      departement: '',
      role: 'USER',
    }
  );

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.email.trim()) newErrors.email = 'L\'email est requis';
    if (!user && !formData.motDePasse) newErrors.motDePasse = 'Le mot de passe est requis';
    if (!formData.telephone.trim()) newErrors.telephone = 'Le téléphone est requis';
    if (!formData.region.trim()) newErrors.region = 'La région est requise';
    if (!formData.departement.trim()) newErrors.departement = 'Le département est requis';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${darkMode ? 'bg-gray-800 text-white' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              {user ? '✏️ Modifier l\'utilisateur' : '➕ Ajouter un utilisateur'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium mb-2">Nom complet *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.nom ? 'border-red-500' : ''
                  }`}
                />
                {errors.nom && <p className="text-red-500 text-xs mt-1">{errors.nom}</p>}
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium mb-2">Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.email ? 'border-red-500' : ''
                  }`}
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              {/* Mot de passe (seulement pour création) */}
              {!user && (
                <div>
                  <label className="block text-sm font-medium mb-2">Mot de passe *</label>
                  <input
                    type="password"
                    name="motDePasse"
                    value={formData.motDePasse}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                      errors.motDePasse ? 'border-red-500' : ''
                    }`}
                  />
                  {errors.motDePasse && <p className="text-red-500 text-xs mt-1">{errors.motDePasse}</p>}
                </div>
              )}

              {/* Téléphone */}
              <div>
                <label className="block text-sm font-medium mb-2">Téléphone *</label>
                <input
                  type="tel"
                  name="telephone"
                  value={formData.telephone}
                  onChange={handleChange}
                  placeholder="77XXXXXXX"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.telephone ? 'border-red-500' : ''
                  }`}
                />
                {errors.telephone && <p className="text-red-500 text-xs mt-1">{errors.telephone}</p>}
              </div>

              {/* Pays */}
              <div>
                <label className="block text-sm font-medium mb-2">Pays *</label>
                <input
                  type="text"
                  name="pays"
                  value={formData.pays}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                />
              </div>

              {/* Région */}
              <div>
                <label className="block text-sm font-medium mb-2">Région *</label>
                <input
                  type="text"
                  name="region"
                  value={formData.region}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.region ? 'border-red-500' : ''
                  }`}
                />
                {errors.region && <p className="text-red-500 text-xs mt-1">{errors.region}</p>}
              </div>

              {/* Département */}
              <div>
                <label className="block text-sm font-medium mb-2">Département *</label>
                <input
                  type="text"
                  name="departement"
                  value={formData.departement}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.departement ? 'border-red-500' : ''
                  }`}
                />
                {errors.departement && <p className="text-red-500 text-xs mt-1">{errors.departement}</p>}
              </div>

              {/* Rôle */}
              <div>
                <label className="block text-sm font-medium mb-2">Rôle *</label>
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                >
                  <option value="USER">👤 Utilisateur</option>
                  <option value="CLIENT">🛒 Client</option>
                  <option value="ADMIN">👨‍💼 Administrateur</option>
                </select>
              </div>
            </div>

            {/* Boutons */}
            <div className="flex gap-4 mt-6">
              <button
                type="button"
                onClick={onClose}
                className={`flex-1 px-4 py-2 rounded-lg border ${
                  darkMode
                    ? 'border-gray-600 hover:bg-gray-700'
                    : 'border-gray-300 hover:bg-gray-100'
                } transition-colors`}
              >
                Annuler
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg"
              >
                {user ? 'Modifier' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
