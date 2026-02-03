# ✨ Fonctionnalités Web Admin

## 🎨 Système de Thèmes

### Thèmes Disponibles
Tous les utilisateurs peuvent choisir parmi 12 thèmes DaisyUI :
- **light** - Clair
- **dark** - Sombre
- **valentine** - Valentine
- **cupcake** - Cupcake
- **cyberpunk** - Cyberpunk
- **synthwave** - Synthwave
- **garden** - Jardin
- **aqua** - Aqua
- **luxury** - Luxe
- **caramellatte** - Caramel Latte
- **abyss** - Abysse
- **systeme** - Système

### Fonctionnalités
- ✅ Sélection de thème dans la sidebar (utilisateurs connectés)
- ✅ Sélection de thème sur la page de login
- ✅ Thème persistant (sauvegardé dans localStorage)
- ✅ Super Admin peut définir un thème par défaut pour tous les nouveaux utilisateurs
- ✅ Application automatique du thème au chargement de l'application

## 🌍 Système Multilingue

### Langues Supportées
- **Français (FR)** 🇫🇷
- **Anglais (EN)** 🇬🇧
- **Chinois (ZH)** 🇨🇳

### Fonctionnalités
- ✅ Sélection de langue dans la sidebar
- ✅ Sélection de langue sur la page de login
- ✅ Langue persistant (sauvegardée dans localStorage)
- ✅ Traductions complètes de l'interface
- ✅ Hook `useTranslation()` pour traductions dynamiques

### Utilisation

```typescript
import { useTranslation } from '../store/languageStore';

function MyComponent() {
  const t = useTranslation();
  
  return <h1>{t('dashboard')}</h1>;
}
```

## 🔧 Configuration Super Admin

### Thème par Défaut
- Le Super Admin peut définir un thème par défaut dans `/system`
- Ce thème sera appliqué aux nouveaux utilisateurs qui n'ont pas encore choisi de thème
- Stocké dans `SystemConfig` avec la clé `default_theme`

### Accès
- Route: `/system` (Super Admin uniquement)
- Section "Thème par défaut" avec sélecteur et bouton de sauvegarde

## 📱 Interface Utilisateur

### Sélecteurs dans la Sidebar
- **Thème** : Icône Palette avec dropdown
- **Langue** : Icône Globe avec dropdown
- Positionnés en bas de la sidebar, avant les informations utilisateur

### Sélecteurs sur la Page de Login
- Positionnés en haut à droite
- Accessibles avant la connexion
- Permettent de personnaliser l'expérience dès le départ

## 🎯 Implémentation Technique

### Stores Zustand
- `themeStore.ts` - Gestion du thème avec persistance
- `languageStore.ts` - Gestion de la langue avec traductions

### Configuration TailwindCSS
- Tous les thèmes DaisyUI configurés dans `tailwind.config.js`
- Thème appliqué via l'attribut `data-theme` sur `<html>`

### Backend
- Endpoint `/system/config/default_theme` pour récupérer le thème par défaut
- Endpoint `/system/config` (POST) pour définir le thème par défaut
