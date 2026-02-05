import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { authService, commandeService, produitService } from '../services';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const currentUser = authService.getCurrentUser();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentCommandes, setRecentCommandes] = useState([]);
  const [produits, setProduits] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fonction pour calculer le montant total d'une commande
      const calculateMontantTotal = (commande) => {
        if (commande.montantTotal !== undefined) {
          return commande.montantTotal;
        }
        // Calculer à partir des lignes si montantTotal n'existe pas
        if (commande.lignes && Array.isArray(commande.lignes)) {
          return commande.lignes.reduce((sum, ligne) => {
            const prixUnitaire = ligne.prixUnitaire || 0;
            const quantite = ligne.quantite || 0;
            return sum + (prixUnitaire * quantite);
          }, 0);
        }
        return 0;
      };

      if (currentUser?.role === 'ADMIN') {
        // Données pour l'admin
        const [allCommandes, allProduits, chiffreAffaires] = await Promise.all([
          commandeService.getAllCommandes(),
          produitService.getAllProduits(),
          commandeService.getChiffreAffairesTotal()
        ]);
        
        // Ajouter montantTotal calculé si manquant
        const commandesAvecMontant = allCommandes.map(cmd => ({
          ...cmd,
          montantTotal: calculateMontantTotal(cmd)
        }));
        
        setRecentCommandes(commandesAvecMontant.slice(0, 5));
        setProduits(allProduits.slice(0, 6));
        setStats({
          totalCommandes: allCommandes.length,
          totalProduits: allProduits.length,
          chiffreAffaires: chiffreAffaires,
          commandesEnCours: allCommandes.filter(c => c.statut === 'PAYEE' || c.statut === 'EN_LIVRAISON').length
        });
      } else {
        // Données pour le client
        const [userCommandes, allProduits] = await Promise.all([
          commandeService.getCommandesByUser(currentUser.id),
          produitService.getAllProduits()
        ]);
        
        // Ajouter montantTotal calculé si manquant
        const commandesAvecMontant = userCommandes.map(cmd => ({
          ...cmd,
          montantTotal: calculateMontantTotal(cmd)
        }));
        
        setRecentCommandes(commandesAvecMontant.slice(0, 3));
        setProduits(allProduits.slice(0, 6)); // Recommandations
        setStats({
          totalCommandes: userCommandes.length,
          commandesEnCours: userCommandes.filter(c => c.statut === 'PAYEE' || c.statut === 'EN_LIVRAISON').length,
          commandesLivrees: userCommandes.filter(c => c.statut === 'LIVREE').length
        });
      }
    } catch (error) {
      console.error('Erreur lors du chargement du dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            📊 Tableau de Bord
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Bienvenue {currentUser?.nom} {currentUser?.prenom}
          </p>
        </div>

        {currentUser?.role === 'ADMIN' ? <AdminDashboard stats={stats} recentCommandes={recentCommandes} produits={produits} /> : <ClientDashboard stats={stats} recentCommandes={recentCommandes} produits={produits} />}
      </div>
    </div>
  );
};

// Dashboard Admin
const AdminDashboard = ({ stats, recentCommandes, produits }) => {
  const getStatutStyle = (statut) => {
    switch (statut) {
      case 'EN_COURS':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'PAYEE':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'EN_LIVRAISON':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'LIVREE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'ANNULEE':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Données pour les graphiques
  const commandesParStatut = [
    { name: 'Payées', value: recentCommandes.filter(c => c.statut === 'PAYEE').length, color: '#8B5CF6' },
    { name: 'En livraison', value: recentCommandes.filter(c => c.statut === 'EN_LIVRAISON').length, color: '#3B82F6' },
    { name: 'Livrées', value: recentCommandes.filter(c => c.statut === 'LIVREE').length, color: '#10B981' },
    { name: 'Annulées', value: recentCommandes.filter(c => c.statut === 'ANNULEE').length, color: '#EF4444' }
  ];

  // Graphique ventes par jour (simulation avec les commandes récentes)
  const ventesParJour = recentCommandes.reduce((acc, cmd) => {
    const date = new Date(cmd.dateCommande).toLocaleDateString('fr-FR', { month: 'short', day: 'numeric' });
    const existing = acc.find(item => item.date === date);
    if (existing) {
      existing.montant += cmd.montantTotal;
      existing.commandes += 1;
    } else {
      acc.push({ date, montant: cmd.montantTotal, commandes: 1 });
    }
    return acc;
  }, []).slice(-7);

  return (
    <>
      {/* Statistiques */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Chiffre d'Affaires</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.chiffreAffaires?.toFixed(2) || 0} FCFA
              </p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-full">
              <span className="text-2xl">💰</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Total Commandes</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.totalCommandes || 0}
              </p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-full">
              <span className="text-2xl">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Commandes en Cours</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.commandesEnCours || 0}
              </p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/20 p-3 rounded-full">
              <span className="text-2xl">🚚</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Produits</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.totalProduits || 0}
              </p>
            </div>
            <div className="bg-purple-100 dark:bg-purple-900/20 p-3 rounded-full">
              <span className="text-2xl">🛍️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Graphiques */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Graphique Ventes */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            📈 Évolution des Ventes
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={ventesParJour}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="date" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Legend />
              <Line type="monotone" dataKey="montant" stroke="#8B5CF6" strokeWidth={2} name="Montant (FCFA)" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Graphique Commandes par Statut */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            📊 Répartition des Commandes
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={commandesParStatut}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {commandesParStatut.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Commandes récentes */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-8">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            📋 Commandes Récentes
          </h2>
          <Link
            to="/mes-commandes"
            className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm"
          >
            Voir tout →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Montant</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentCommandes.map((commande) => (
                <tr key={commande.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    #{commande.id}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                    {new Date(commande.dateCommande).toLocaleDateString('fr-FR')}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white font-semibold">
                    {commande.montantTotal?.toFixed(2)} FCFA
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatutStyle(commande.statut)}`}>
                      {commande.statut}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Gestion des produits */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            🛍️ Gestion des Produits
          </h2>
          <Link
            to="/admin/products"
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
          >
            + Gérer les produits
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {produits.map((produit) => (
            <div key={produit.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg transition-shadow">
              <img
                src={produit.imageUrl || 'https://via.placeholder.com/150'}
                alt={produit.nom}
                className="w-full h-32 object-cover rounded mb-3"
              />
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{produit.nom}</h3>
              <p className="text-indigo-600 dark:text-indigo-400 font-bold">{produit.prix?.toFixed(2)} FCFA</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Stock: {produit.stock}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// Dashboard Client
const ClientDashboard = ({ stats, recentCommandes, produits }) => {
  const getStatutStyle = (statut) => {
    switch (statut) {
      case 'EN_COURS':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'PAYEE':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400';
      case 'EN_LIVRAISON':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400';
      case 'LIVREE':
        return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400';
      case 'ANNULEE':
        return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Données pour les graphiques
  const commandesParMois = recentCommandes.reduce((acc, cmd) => {
    const mois = new Date(cmd.dateCommande).toLocaleDateString('fr-FR', { month: 'short' });
    const existing = acc.find(item => item.mois === mois);
    if (existing) {
      existing.montant += cmd.montantTotal;
      existing.nombre += 1;
    } else {
      acc.push({ mois, montant: cmd.montantTotal, nombre: 1 });
    }
    return acc;
  }, []);

  return (
    <>
      {/* Statistiques Client */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Mes Commandes</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.totalCommandes || 0}
              </p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/20 p-3 rounded-full">
              <span className="text-2xl">📦</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">En Cours</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.commandesEnCours || 0}
              </p>
            </div>
            <div className="bg-orange-100 dark:bg-orange-900/20 p-3 rounded-full">
              <span className="text-2xl">🚚</span>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 dark:text-gray-400 text-sm font-medium">Livrées</p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                {stats?.commandesLivrees || 0}
              </p>
            </div>
            <div className="bg-green-100 dark:bg-green-900/20 p-3 rounded-full">
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>
      </div>

      {/* Graphique des dépenses */}
      {commandesParMois.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            💰 Historique de mes Achats
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={commandesParMois}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="mois" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px', color: '#fff' }}
              />
              <Legend />
              <Bar dataKey="montant" fill="#6366F1" name="Montant (FCFA)" />
              <Bar dataKey="nombre" fill="#10B981" name="Nombre de commandes" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Commandes récentes */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-8">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            📋 Mes Commandes Récentes
          </h2>
          <Link
            to="/mes-commandes"
            className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm"
          >
            Voir tout →
          </Link>
        </div>
        {recentCommandes.length > 0 ? (
          <div className="p-6 space-y-4">
            {recentCommandes.map((commande) => (
              <Link
                key={commande.id}
                to={`/commandes/${commande.id}`}
                className="block border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-900 dark:text-white">
                      Commande #{commande.id}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                      {new Date(commande.dateCommande).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900 dark:text-white">
                      {commande.montantTotal?.toFixed(2)} FCFA
                    </p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold mt-1 ${getStatutStyle(commande.statut)}`}>
                      {commande.statut}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <div className="text-6xl mb-4">📦</div>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Vous n'avez pas encore de commande</p>
            <Link
              to="/catalog"
              className="inline-block px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Découvrir nos produits
            </Link>
          </div>
        )}
      </div>

      {/* Recommandations */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            ⭐ Recommandations pour vous
          </h2>
          <Link
            to="/catalog"
            className="text-indigo-600 dark:text-indigo-400 hover:underline text-sm"
          >
            Voir tout →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
          {produits.map((produit) => (
            <Link
              key={produit.id}
              to={`/products/${produit.id}`}
              className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-lg transition-shadow"
            >
              <img
                src={produit.imageUrl || 'https://via.placeholder.com/150'}
                alt={produit.nom}
                className="w-full h-32 object-cover rounded mb-3"
              />
              <h3 className="font-semibold text-gray-900 dark:text-white mb-1">{produit.nom}</h3>
              <p className="text-indigo-600 dark:text-indigo-400 font-bold">{produit.prix?.toFixed(2)} FCFA</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">{produit.description}</p>
            </Link>
          ))}
        </div>
      </div>
    </>
  );
};

export default Dashboard;