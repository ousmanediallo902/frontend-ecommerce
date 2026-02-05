# Gestion des Utilisateurs - Documentation

## 🎯 Fonctionnalités

La page de gestion des utilisateurs permet aux administrateurs de :

- ✅ **Lister** tous les utilisateurs avec pagination
- ✅ **Créer** de nouveaux utilisateurs
- ✅ **Modifier** les informations des utilisateurs existants
- ✅ **Supprimer** des utilisateurs
- ✅ **Filtrer** par rôle (ADMIN, CLIENT, USER)
- ✅ **Rechercher** par nom ou email
- ✅ **Voir les statistiques** : nombre total, par rôle

## 🔐 Accès

- **URL** : `/users`
- **Rôle requis** : ADMIN uniquement
- **Menu** : Le lien "Utilisateurs" apparaît dans le Sidebar uniquement pour les administrateurs

## 📊 Interface

### Statistiques
4 cartes affichent :
- Total des utilisateurs
- Nombre d'administrateurs
- Nombre de clients
- Nombre d'utilisateurs

### Filtres
- **Recherche** : Par nom ou email
- **Rôle** : Tous / ADMIN / CLIENT / USER

### Tableau
Colonnes affichées :
- Nom
- Email
- Téléphone
- Localisation (Département, Région, Pays)
- Rôle (avec badge coloré)
- Actions (Modifier / Supprimer)

### Modal d'édition
Formulaire pour créer ou modifier un utilisateur :
- Nom complet *
- Email *
- Téléphone * (format sénégalais : 77XXXXXXX)
- Pays * (par défaut : Sénégal)
- Région *
- Département *
- Rôle * (USER / CLIENT / ADMIN)
- Mot de passe * (uniquement à la création)

## 🛠️ Services utilisés

### authService
- `getCurrentUser()` : Récupère l'utilisateur connecté
- `hasRole(role)` : Vérifie le rôle

### userService
- `getAllUsers()` : Liste tous les utilisateurs
- `getUserById(id)` : Récupère un utilisateur
- `createUser(userCreateDTO)` : Crée un utilisateur
- `updateUser(id, userDTO)` : Modifie un utilisateur
- `deleteUser(id)` : Supprime un utilisateur
- `getUsersByRole(role)` : Filtre par rôle

## 🎨 Design

- **Mode sombre** : Compatible avec le thème dark/light
- **Responsive** : S'adapte aux mobiles et tablettes
- **Animations** : Transitions fluides
- **Badges** : Couleurs par rôle
  - ADMIN : Violet 👨‍💼
  - CLIENT : Vert 🛒
  - USER : Bleu 👤

## 🚀 Utilisation

```jsx
// Dans App.jsx - Route protégée
<Route
  path="/users"
  element={
    <ProtectedRoute user={user}>
      <RoleGuard requiredRole="ADMIN">
        <UserManagement darkMode={darkMode} />
      </RoleGuard>
    </ProtectedRoute>
  }
/>
```

## 📝 Validation

### Champs obligatoires
- Nom complet
- Email (format email)
- Téléphone (format sénégalais)
- Région
- Département
- Mot de passe (uniquement création, min 6 caractères)

### Format téléphone
- `77XXXXXXX` ou `+22177XXXXXXX`
- Préfixes acceptés : 70, 76, 77, 78

## ⚠️ Gestion des erreurs

- Message d'erreur affiché en haut de la page
- Validation des formulaires avant envoi
- Confirmation avant suppression
- Gestion des erreurs API avec messages clairs

## 🔄 Workflow

1. **Chargement** : Récupération de tous les utilisateurs au montage du composant
2. **Filtrage** : Application des filtres de recherche et rôle côté client
3. **Actions** :
   - **Créer** : Modal vide → Saisie → Validation → API → Rafraîchissement
   - **Modifier** : Modal pré-rempli → Modification → Validation → API → Rafraîchissement
   - **Supprimer** : Confirmation → API → Retrait de la liste

## 🎯 Points clés

- Interface intuitive et moderne
- Feedback visuel immédiat
- Protection par rôle
- Validation côté client et serveur
- Gestion complète des états (loading, error, success)
