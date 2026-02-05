import { useState, useEffect } from 'react';
import { authService, userService } from '../services';
import { useNavigate } from 'react-router-dom';

const Profile = ({ darkMode }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    pays: '',
    region: '',
    departement: '',
  });

  // Charger les informations de l'utilisateur
  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    
    setUser(currentUser);
    setFormData({
      nom: currentUser.nom || '',
      email: currentUser.email || '',
      telephone: currentUser.telephone || '',
      pays: currentUser.pays || '',
      region: currentUser.region || '',
      departement: currentUser.departement || '',
    });
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      // Mettre à jour l'utilisateur via l'API
      const updatedUser = await userService.updateUser(user.id, {
        ...formData,
        role: user.role,
      });

      // Mettre à jour le localStorage
      const updatedUserWithRole = { ...updatedUser, role: user.role };
      localStorage.setItem('user', JSON.stringify(updatedUserWithRole));
      
      setUser(updatedUserWithRole);
      setSuccess('Profil mis à jour avec succès !');
      setIsEditing(false);

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      nom: user.nom || '',
      email: user.email || '',
      telephone: user.telephone || '',
      pays: user.pays || '',
      region: user.region || '',
      departement: user.departement || '',
    });
    setIsEditing(false);
    setError('');
  };

  if (!user) {
    return (
      <div className="p-6 lg:p-8 max-w-2xl mx-auto">
        <div className={`rounded-2xl p-8 text-center ${
          darkMode ? 'bg-gray-800' : 'bg-white border border-gray-200'
        }`}>
          <div className="text-6xl mb-4">🔒</div>
          <h2 className={`text-2xl font-bold mb-4 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Connectez-vous
          </h2>
          <p className={darkMode ? 'text-gray-300' : 'text-gray-600'}>
            Vous devez être connecté pour accéder à votre profil.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* En-tête */}
      <div className="mb-8">
        <h1 className={`text-3xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          👤 Mon Profil
        </h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Gérez vos informations personnelles
        </p>
      </div>

      {/* Messages */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg">
          ✅ {success}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Carte Avatar et Rôle */}
        <div className={`lg:col-span-1 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-lg`}>
          <div className="text-center">
            {/* Avatar */}
            <div className="relative inline-block mb-4">
              <div className="w-32 h-32 rounded-full bg-gradient-to-r from-indigo-500 to-purple-600 flex items-center justify-center text-white text-5xl font-bold">
                {user.nom ? user.nom.charAt(0).toUpperCase() : '👤'}
              </div>
            </div>

            {/* Nom et Email */}
            <h2 className={`text-xl font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {user.nom}
            </h2>
            <p className={`text-sm mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {user.email}
            </p>

            {/* Badge Rôle */}
            <div className="mb-6">
              <RoleBadge role={user.role} />
            </div>

            {/* Statistiques */}
            <div className={`border-t pt-4 ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {user.id}
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    ID Utilisateur
                  </p>
                </div>
                <div>
                  <p className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    {user.role}
                  </p>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Rôle
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Formulaire d'informations */}
        <div className={`lg:col-span-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-lg`}>
          <div className="flex justify-between items-center mb-6">
            <h3 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              Informations personnelles
            </h3>
            {!isEditing && (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg"
              >
                ✏️ Modifier
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nom */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Nom complet
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="nom"
                    value={formData.nom}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.nom || '-'}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.email || '-'}
                  </p>
                )}
              </div>

              {/* Téléphone */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Téléphone
                </label>
                {isEditing ? (
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    placeholder="77XXXXXXX"
                    pattern="^(\+221)?(70|76|77|78)[0-9]{7}$"
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.telephone || '-'}
                  </p>
                )}
              </div>

              {/* Pays */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Pays
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="pays"
                    value={formData.pays}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.pays || '-'}
                  </p>
                )}
              </div>

              {/* Région */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Région
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="region"
                    value={formData.region}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.region || '-'}
                  </p>
                )}
              </div>

              {/* Département */}
              <div>
                <label className={`block text-sm font-medium mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Département
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="departement"
                    value={formData.departement}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 rounded-lg border ${
                      darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                    required
                  />
                ) : (
                  <p className={`px-4 py-2 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'}`}>
                    {user.departement || '-'}
                  </p>
                )}
              </div>
            </div>

            {/* Boutons d'action */}
            {isEditing && (
              <div className="flex gap-4 mt-6">
                <button
                  type="button"
                  onClick={handleCancel}
                  className={`flex-1 px-4 py-2 rounded-lg border ${
                    darkMode ? 'border-gray-600 hover:bg-gray-700' : 'border-gray-300 hover:bg-gray-100'
                  } transition-colors`}
                  disabled={loading}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Enregistrement...' : '💾 Enregistrer'}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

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
    <span className={`inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full border ${styles[role]}`}>
      <span className="text-lg">{icons[role]}</span>
      {role}
    </span>
  );
}

export default Profile;
