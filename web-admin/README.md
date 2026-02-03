# 🖥️ BizTrack Web Admin

Panneau d'administration web pour BizTrack AI, construit avec React + Vite + TailwindCSS + DaisyUI.

## 🚀 Démarrage Rapide

### Installation

```bash
npm install
```

### Développement

```bash
npm run dev
```

L'application sera accessible sur http://localhost:5173

### Build Production

```bash
npm run build
```

Les fichiers seront générés dans le dossier `dist/`.

## 📦 Technologies

- **React 18** - Bibliothèque UI
- **Vite** - Build tool ultra-rapide
- **TypeScript** - Typage statique
- **React Router** - Navigation
- **Zustand** - Gestion d'état
- **React Query** - Gestion des données serveur
- **TailwindCSS** - Styles utilitaires
- **DaisyUI** - Composants UI
- **Recharts** - Graphiques
- **React Hook Form** - Formulaires
- **Axios** - Client HTTP

## 🎨 Fonctionnalités

### Super Admin
- ✅ Gestion des entreprises
- ✅ Gestion des utilisateurs
- ✅ Configuration système
- ✅ Mode maintenance
- ✅ Configuration des paiements

### Company Owner
- ✅ Dashboard avec KPIs
- ✅ Gestion des produits
- ✅ Gestion des ventes
- ✅ Abonnements
- ✅ Alertes
- ✅ Rapports

### Staff
- ✅ Accès restreint
- ✅ Consultation des données

## 🔐 Authentification

L'application utilise JWT avec refresh tokens. Les tokens sont stockés de manière sécurisée et rafraîchis automatiquement.

## 📱 Responsive

L'interface est entièrement responsive et s'adapte aux différentes tailles d'écran.

## 🎯 Structure

```
src/
├── components/     # Composants réutilisables
├── pages/         # Pages de l'application
├── services/      # Services API
├── store/         # État global (Zustand)
└── App.tsx        # Composant principal
```

## 🌍 Variables d'environnement

Créer un fichier `.env` :

```env
VITE_API_URL=http://localhost:3000/api
```
