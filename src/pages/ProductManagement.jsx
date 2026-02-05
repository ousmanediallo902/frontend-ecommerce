import { useState, useEffect } from 'react';
import { produitService } from '../services';

export default function ProductManagement({ darkMode }) {
  const [produits, setProduits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProduit, setSelectedProduit] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  // Charger tous les produits
  useEffect(() => {
    loadProduits();
  }, []);

  const loadProduits = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await produitService.getAllProduits();
      setProduits(data);
    } catch (err) {
      setError('Erreur lors du chargement des produits');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer un produit
  const handleDelete = async (id) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      await produitService.deleteProduit(id);
      setProduits(produits.filter(p => p.id !== id));
    } catch (err) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  };

  // Ouvrir le modal pour éditer
  const handleEdit = (produit) => {
    setSelectedProduit(produit);
    setShowModal(true);
  };

  // Ouvrir le modal pour créer
  const handleCreate = () => {
    setSelectedProduit(null);
    setShowModal(true);
  };

  // Fermer le modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedProduit(null);
  };

  // Sauvegarder (créer ou modifier)
  const handleSave = async (produitData, imageFile) => {
    try {
      if (selectedProduit) {
        // Modification
        const updated = await produitService.updateProduit(selectedProduit.id, produitData, imageFile);
        setProduits(produits.map(p => p.id === selectedProduit.id ? updated : p));
      } else {
        // Création
        const newProduit = await produitService.createProduit(produitData, imageFile);
        setProduits([...produits, newProduit]);
      }
      closeModal();
    } catch (err) {
      setError('Erreur lors de la sauvegarde');
      console.error(err);
    }
  };

  // Filtrer les produits
  const filteredProduits = produits.filter(produit =>
    produit.nom?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    produit.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Statistiques
  const stats = {
    total: produits.length,
    stock: produits.reduce((acc, p) => acc + (p.stock || 0), 0),
    valeurStock: produits.reduce((acc, p) => acc + (p.prix * p.stock), 0),
  };

  return (
    <div className={`p-6 ${darkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} min-h-screen`}>
      {/* En-tête */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Gestion des Produits</h1>
        <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
          Gérer le catalogue de produits de la plateforme
        </p>
      </div>

      {/* Message d'erreur */}
      {error && (
        <div className="mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded-lg">
          {error}
        </div>
      )}

      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <StatCard
          title="Total Produits"
          value={stats.total}
          icon="📦"
          color="blue"
          darkMode={darkMode}
        />
        <StatCard
          title="Stock Total"
          value={stats.stock}
          icon="📊"
          color="green"
          darkMode={darkMode}
        />
        <StatCard
          title="Valeur Stock"
          value={`${stats.valeurStock.toFixed(2)} FCFA`}
          icon="💰"
          color="purple"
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
              placeholder="🔍 Rechercher un produit..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full px-4 py-2 rounded-lg border ${
                darkMode
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-gray-50 border-gray-300'
              } focus:outline-none focus:ring-2 focus:ring-purple-500`}
            />
          </div>

          {/* Bouton Ajouter */}
          <button
            onClick={handleCreate}
            className="px-6 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            ➕ Ajouter un produit
          </button>
        </div>
      </div>

      {/* Grille des produits */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="mt-4">Chargement...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProduits.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>
                Aucun produit trouvé
              </p>
            </div>
          ) : (
            filteredProduits.map((produit) => (
              <ProductCard
                key={produit.id}
                produit={produit}
                darkMode={darkMode}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <ProductModal
          produit={selectedProduit}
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
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
  };

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-6 rounded-lg shadow-md`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>
            {title}
          </p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
        <div className={`text-4xl bg-gradient-to-r ${colors[color]} bg-clip-text text-transparent`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

// Composant ProductCard
function ProductCard({ produit, darkMode, onEdit, onDelete }) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300`}>
      {/* Image */}
      <div className="h-48 bg-gray-200 overflow-hidden">
        {produit.imageUrl && !imageError ? (
          <img
            src={produit.imageUrl}
            alt={produit.nom}
            className="w-full h-full object-cover"
            onError={() => {
              console.error('Erreur de chargement image:', produit.imageUrl);
              setImageError(true);
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">
            📦
          </div>
        )}
      </div>

      {/* Contenu */}
      <div className="p-4">
        <h3 className={`text-lg font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          {produit.nom}
        </h3>
        <p className={`text-sm mb-3 line-clamp-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {produit.description}
        </p>

        {/* Prix et Stock */}
        <div className="flex justify-between items-center mb-3">
          <div>
            <p className="text-xl font-bold text-purple-600">
              {produit.prix} FCFA
            </p>
          </div>
          <div className={`text-sm ${produit.stock > 0 ? 'text-green-600' : 'text-red-600'}`}>
            Stock: {produit.stock}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <button
            onClick={() => onEdit(produit)}
            className="flex-1 px-3 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
          >
            ✏️ Modifier
          </button>
          <button
            onClick={() => onDelete(produit.id)}
            className="flex-1 px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
          >
            🗑️ Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

// Composant ProductModal
function ProductModal({ produit, onClose, onSave, darkMode }) {
  const [formData, setFormData] = useState(
    produit || {
      nom: '',
      description: '',
      prix: '',
      stock: '',
      categorieId: '',
    }
  );

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(produit?.imageUrl || null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.nom.trim()) newErrors.nom = 'Le nom est requis';
    if (!formData.description.trim()) newErrors.description = 'La description est requise';
    if (!formData.prix || formData.prix <= 0) newErrors.prix = 'Le prix doit être supérieur à 0';
    if (formData.stock === '' || formData.stock < 0) newErrors.stock = 'Le stock doit être >= 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      onSave(formData, imageFile);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${darkMode ? 'bg-gray-800 text-white' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto`}>
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">
              {produit ? '✏️ Modifier le produit' : '➕ Ajouter un produit'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Image Upload */}
            <div className="mb-6">
              <label className="block text-sm font-medium mb-2">Image du produit</label>
              <div className="flex items-center gap-4">
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded-lg"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className={`flex-1 px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  }`}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Nom */}
              <div>
                <label className="block text-sm font-medium mb-2">Nom du produit *</label>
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

              {/* Prix */}
              <div>
                <label className="block text-sm font-medium mb-2">Prix (FCFA) *</label>
                <input
                  type="number"
                  name="prix"
                  value={formData.prix}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.prix ? 'border-red-500' : ''
                  }`}
                />
                {errors.prix && <p className="text-red-500 text-xs mt-1">{errors.prix}</p>}
              </div>

              {/* Stock */}
              <div>
                <label className="block text-sm font-medium mb-2">Stock *</label>
                <input
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.stock ? 'border-red-500' : ''
                  }`}
                />
                {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock}</p>}
              </div>

              {/* Catégorie ID */}
              <div>
                <label className="block text-sm font-medium mb-2">ID Catégorie</label>
                <input
                  type="number"
                  name="categorieId"
                  value={formData.categorieId}
                  onChange={handleChange}
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500`}
                />
              </div>

              {/* Description */}
              <div className="md:col-span-2">
                <label className="block text-sm font-medium mb-2">Description *</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className={`w-full px-4 py-2 rounded-lg border ${
                    darkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-300'
                  } focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                    errors.description ? 'border-red-500' : ''
                  }`}
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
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
                {produit ? 'Modifier' : 'Créer'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
