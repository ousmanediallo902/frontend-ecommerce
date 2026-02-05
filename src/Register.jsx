import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authService } from './services';
import { PublicNavbar } from './components';

export default function Register() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
  };

  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    motDePasse: '',
    confirmPassword: '',
    telephone: '',
    pays: 'Sénégal',
    region: '',
    departement: '',
    role: 'USER', // Par défaut USER
  });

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
    setSuccess(false);

    // Validation du mot de passe
    if (formData.motDePasse !== formData.confirmPassword) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.motDePasse.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères');
      return;
    }

    setLoading(true);

    try {
      // Préparer les données sans confirmPassword
      const { confirmPassword, ...registerData } = formData;

      // Appel API pour l'inscription
      await authService.register(registerData);
      
      setSuccess(true);
      
      // Redirection vers login après 2 secondes
      setTimeout(() => {
        navigate('/login');
      }, 2000);
      
    } catch (err) {
      setError(err.message || 'Erreur lors de l\'inscription');
      console.error('Erreur d\'inscription:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PublicNavbar darkMode={darkMode} toggleTheme={toggleTheme} />
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 py-8 pt-24">
        <form onSubmit={handleSubmit} className="bg-white/95 backdrop-blur-sm p-8 rounded-2xl shadow-2xl w-full max-w-2xl transform transition-all duration-300 my-8">
        {/* Icône d'inscription */}
        <div className="flex justify-center mb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-3xl">
            👤
          </div>
        </div>

        <h2 className="text-4xl font-bold text-transparent bg-gradient-to-r from-indigo-500 to-purple-600 bg-clip-text mb-2 text-center">
          Inscription
        </h2>
        <p className="text-gray-600 text-center mb-6">Créez votre compte</p>
        
        {/* Message d'erreur */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
            {error}
          </div>
        )}

        {/* Message de succès */}
        {success && (
          <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg">
            Inscription réussie ! Redirection vers la page de connexion...
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nom */}
          <div>
            <label htmlFor="nom" className="block text-gray-700 text-sm font-semibold mb-2">
              Nom complet *
            </label>
            <input
              id="nom"
              name="nom"
              type="text"
              placeholder="Ousmane Diallo"
              value={formData.nom}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-gray-700 text-sm font-semibold mb-2">
              Email *
            </label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="votre@email.com"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Téléphone */}
          <div>
            <label htmlFor="telephone" className="block text-gray-700 text-sm font-semibold mb-2">
              Téléphone *
            </label>
            <input
              id="telephone"
              name="telephone"
              type="tel"
              placeholder="77XXXXXXX ou +22177XXXXXXX"
              value={formData.telephone}
              onChange={handleChange}
              pattern="^(\+221)?(70|76|77|78)[0-9]{7}$"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Pays */}
          <div>
            <label htmlFor="pays" className="block text-gray-700 text-sm font-semibold mb-2">
              Pays *
            </label>
            <input
              id="pays"
              name="pays"
              type="text"
              value={formData.pays}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Région */}
          <div>
            <label htmlFor="region" className="block text-gray-700 text-sm font-semibold mb-2">
              Région *
            </label>
            <input
              id="region"
              name="region"
              type="text"
              placeholder="Dakar"
              value={formData.region}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Département */}
          <div>
            <label htmlFor="departement" className="block text-gray-700 text-sm font-semibold mb-2">
              Département *
            </label>
            <input
              id="departement"
              name="departement"
              type="text"
              placeholder="Dakar"
              value={formData.departement}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
            />
          </div>

          {/* Mot de passe */}
          <div>
            <label htmlFor="motDePasse" className="block text-gray-700 text-sm font-semibold mb-2">
              Mot de passe *
            </label>
            <input
              id="motDePasse"
              name="motDePasse"
              type="password"
              placeholder="••••••••"
              value={formData.motDePasse}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
              minLength={6}
            />
          </div>

          {/* Confirmation mot de passe */}
          <div>
            <label htmlFor="confirmPassword" className="block text-gray-700 text-sm font-semibold mb-2">
              Confirmer le mot de passe *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              required
              minLength={6}
            />
          </div>
        </div>

        {/* Bouton d'inscription */}
        <button 
          type="submit" 
          disabled={loading}
          className="w-full mt-6 p-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold rounded-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Inscription en cours...' : 'S\'inscrire'}
        </button>

        <p className="text-center text-gray-600 text-sm mt-4">
          Vous avez déjà un compte ? <Link to="/login" className="text-purple-600 hover:text-purple-700 font-semibold">Se connecter</Link>
        </p>
      </form>
      </div>
    </>
  );
}
