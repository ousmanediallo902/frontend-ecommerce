import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { produitService, commentaireService, panierService, authService } from '../services';
import { PublicNavbar } from '../components';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produit, setProduit] = useState(null);
  const [commentaires, setCommentaires] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [quantite, setQuantite] = useState(1);
  const [darkMode, setDarkMode] = useState(false);
  
  // État pour le formulaire de commentaire
  const [showCommentForm, setShowCommentForm] = useState(false);
  const [newComment, setNewComment] = useState({ contenu: '', note: 5 });
  const [submittingComment, setSubmittingComment] = useState(false);

  const currentUser = authService.getCurrentUser();

  useEffect(() => {
    loadProductData();
    // Récupérer le mode sombre depuis localStorage
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
  }, [id]);

  const toggleTheme = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
  };

  const loadProductData = async () => {
    try {
      setLoading(true);
      const [produitData, commentairesData] = await Promise.all([
        produitService.getProduitById(id),
        commentaireService.getCommentairesByProduit(id)
      ]);
      setProduit(produitData);
      setCommentaires(commentairesData);
    } catch (err) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = () => {
    try {
      panierService.addToPanier(produit, quantite);
      alert(`${quantite} x ${produit.nom} ajouté(s) au panier !`);
    } catch (err) {
      alert('Erreur lors de l\'ajout au panier');
    }
  };

  const handleSubmitComment = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      alert('Vous devez être connecté pour laisser un commentaire');
      navigate('/login');
      return;
    }

    try {
      setSubmittingComment(true);
      const commentData = {
        contenu: newComment.contenu,
        note: newComment.note,
        userId: currentUser.id,
        produitId: parseInt(id),
      };
      
      await commentaireService.createCommentaire(commentData);
      setNewComment({ contenu: '', note: 5 });
      setShowCommentForm(false);
      await loadProductData(); // Recharger les commentaires
      alert('Commentaire ajouté avec succès !');
    } catch (err) {
      alert('Erreur lors de l\'ajout du commentaire');
      console.error(err);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentaireId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      return;
    }

    try {
      await commentaireService.deleteCommentaire(commentaireId);
      await loadProductData(); // Recharger les commentaires
      alert('Commentaire supprimé avec succès !');
    } catch (err) {
      alert('Erreur lors de la suppression du commentaire');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !produit) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <p className="text-red-600 text-xl mb-4">{error || 'Produit non trouvé'}</p>
        <Link to="/catalog" className="text-indigo-600 hover:underline">
          ← Retour au catalogue
        </Link>
      </div>
    );
  }

  const averageNote = commentaires.length > 0
    ? (commentaires.reduce((sum, c) => sum + c.note, 0) / commentaires.length).toFixed(1)
    : null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navbar public ou privé selon l'authentification */}
      {!currentUser && <PublicNavbar darkMode={darkMode} toggleTheme={toggleTheme} />}
      
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 ${!currentUser ? 'pt-24' : ''}`}>
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link to="/catalog" className="text-indigo-600 hover:underline">
            ← Retour au catalogue
          </Link>
        </nav>

        {/* Détails du produit */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8">
            {/* Image */}
            <div className="bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center h-96">
              {!imageError && produit.imageUrl ? (
                <img
                  src={produit.imageUrl}
                  alt={produit.nom}
                  className="max-w-full max-h-full object-contain"
                  onError={() => setImageError(true)}
                />
              ) : (
                <span className="text-9xl">📦</span>
              )}
            </div>

            {/* Informations */}
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                {produit.nom}
              </h1>

              {averageNote && (
                <div className="flex items-center mb-4">
                  <StarRating rating={parseFloat(averageNote)} />
                  <span className="ml-2 text-gray-600 dark:text-gray-400">
                    ({commentaires.length} avis)
                  </span>
                </div>
              )}

              <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mb-6">
                {produit.prix?.toLocaleString()} FCFA
              </p>

              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                  Description
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {produit.description || 'Aucune description disponible'}
                </p>
              </div>

              <div className="mb-6">
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold">Stock disponible:</span>{' '}
                  {produit.quantiteEnStock || 0} unités
                </p>
              </div>

              {/* Sélection quantité et ajout au panier */}
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded-lg">
                  <button
                    onClick={() => setQuantite(Math.max(1, quantite - 1))}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    −
                  </button>
                  <input
                    type="number"
                    value={quantite}
                    onChange={(e) => setQuantite(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-16 text-center border-x border-gray-300 dark:border-gray-600 bg-transparent dark:text-white"
                    min="1"
                    max={produit.quantiteEnStock}
                  />
                  <button
                    onClick={() => setQuantite(Math.min(produit.quantiteEnStock, quantite + 1))}
                    className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={handleAddToCart}
                  disabled={!produit.quantiteEnStock || produit.quantiteEnStock <= 0}
                  className={`flex-1 px-6 py-3 rounded-lg font-semibold transition-colors ${
                    produit.quantiteEnStock > 0
                      ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {produit.quantiteEnStock > 0 ? '🛒 Ajouter au panier' : 'Rupture de stock'}
                </button>
              </div>

              <Link
                to="/panier"
                className="block text-center px-6 py-3 border border-indigo-600 text-indigo-600 dark:text-indigo-400 rounded-lg hover:bg-indigo-50 dark:hover:bg-gray-700 transition-colors"
              >
                Voir le panier
              </Link>
            </div>
          </div>
        </div>

        {/* Section Commentaires */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              💬 Avis clients ({commentaires.length})
            </h2>
            {currentUser && (
              <button
                onClick={() => setShowCommentForm(!showCommentForm)}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                {showCommentForm ? 'Annuler' : '✍️ Laisser un avis'}
              </button>
            )}
          </div>

          {/* Formulaire d'ajout de commentaire */}
          {showCommentForm && (
            <form onSubmit={handleSubmitComment} className="mb-8 p-6 bg-gray-50 dark:bg-gray-700 rounded-lg">
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Note
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewComment({ ...newComment, note: star })}
                      className="text-3xl"
                    >
                      {star <= newComment.note ? '⭐' : '☆'}
                    </button>
                  ))}
                  <span className="ml-2 text-gray-600 dark:text-gray-400">
                    {newComment.note}/5
                  </span>
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Votre avis
                </label>
                <textarea
                  value={newComment.contenu}
                  onChange={(e) => setNewComment({ ...newComment, contenu: e.target.value })}
                  required
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-indigo-500"
                  placeholder="Partagez votre expérience avec ce produit..."
                />
              </div>

              <button
                type="submit"
                disabled={submittingComment}
                className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-400 transition-colors"
              >
                {submittingComment ? 'Publication...' : 'Publier mon avis'}
              </button>
            </form>
          )}

          {/* Liste des commentaires */}
          {commentaires.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-center py-8">
              Aucun avis pour le moment. Soyez le premier à en laisser un !
            </p>
          ) : (
            <div className="space-y-6">
              {commentaires.map((commentaire) => (
                <CommentCard 
                  key={commentaire.id} 
                  commentaire={commentaire}
                  currentUser={currentUser}
                  onDelete={handleDeleteComment}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StarRating({ rating }) {
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  return (
    <div className="flex items-center">
      {[...Array(5)].map((_, i) => (
        <span key={i} className="text-yellow-400 text-xl">
          {i < fullStars ? '⭐' : i === fullStars && hasHalfStar ? '⭐' : '☆'}
        </span>
      ))}
      <span className="ml-2 text-gray-600 dark:text-gray-400 font-semibold">
        {rating}
      </span>
    </div>
  );
}

function CommentCard({ commentaire, currentUser, onDelete }) {
  const isAuthor = currentUser && currentUser.id === commentaire.userId;

  return (
    <div className="border-b border-gray-200 dark:border-gray-700 pb-6 last:border-0">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {commentaire.userNom || 'Utilisateur'}
          </p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {new Date(commentaire.dateCommentaire).toLocaleDateString('fr-FR')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <span key={i} className="text-yellow-400">
                {i < commentaire.note ? '⭐' : '☆'}
              </span>
            ))}
          </div>
          {isAuthor && (
            <button
              onClick={() => onDelete(commentaire.id)}
              className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
              title="Supprimer mon commentaire"
            >
              🗑️
            </button>
          )}
        </div>
      </div>
      <p className="text-gray-700 dark:text-gray-300">
        {commentaire.contenu}
      </p>
    </div>
  );
}
