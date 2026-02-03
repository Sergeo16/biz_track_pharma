# 📱 BizTrack Mobile App

Application mobile React Native avec Expo pour BizTrack AI.

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Expo Go app sur votre téléphone (iOS/Android)

### Installation

```bash
# Installer les dépendances
npm install --legacy-peer-deps

# Corriger les versions incompatibles (si nécessaire)
npx expo install --fix

# Démarrer le serveur de développement
npm start
```

**Notes importantes** :
- `--legacy-peer-deps` est nécessaire car `react-native-web` n'a pas encore de support officiel pour React 19
- Les assets (icônes, splash screen) sont temporairement désactivés dans `app.json`. Voir `assets/README.md` pour les créer plus tard

### Utilisation

1. **Scanner le QR code** avec Expo Go (Android) ou l'appareil photo (iOS)
2. Ou utiliser les raccourcis clavier :
   - `a` - Ouvrir sur Android
   - `i` - Ouvrir sur simulateur iOS
   - `w` - Ouvrir dans le navigateur web

## 📦 Structure

```
mobile-app/
├── src/
│   ├── screens/       # Écrans de l'application
│   ├── components/    # Composants réutilisables
│   ├── services/      # Services API
│   ├── store/         # Gestion d'état (Redux/Zustand)
│   ├── navigation/    # Navigation
│   ├── utils/         # Utilitaires
│   └── i18n/          # Traductions (FR, EN, ZH)
├── assets/            # Images, fonts, etc.
└── app.json           # Configuration Expo
```

## 🔧 Configuration

### Variables d'environnement

**IMPORTANT** : Sur un appareil mobile réel, `localhost` ne fonctionne pas. Vous devez utiliser l'adresse IP locale de votre Mac.

1. Trouver votre adresse IP locale :
   ```bash
   ipconfig getifaddr en0  # Sur Mac
   ```

2. Créer un fichier `.env` :
   ```bash
   cp .env.example .env
   ```

3. Éditer `.env` avec votre IP locale :
   ```env
   EXPO_PUBLIC_API_URL=http://192.168.100.13:3000/api
   ```
   Remplacez `192.168.100.13` par votre adresse IP locale.

**Note** : Pour le simulateur iOS, vous pouvez utiliser `localhost` directement.

### Thème

L'application supporte les thèmes clair/sombre et utilise DaisyUI pour la cohérence avec le web admin.

## 🌍 Multilingue

L'application supporte :
- Français (FR)
- Anglais (EN)
- Chinois (ZH)

## 🔐 Fonctionnalités

- ✅ Authentification (login/logout)
- ✅ Dashboard avec KPIs
- ✅ Gestion des produits
- ✅ Ventes et achats
- ✅ Alertes en temps réel
- ✅ Mode hors-ligne avec synchronisation
- ✅ Thèmes personnalisables
- ✅ Notifications push

## 📱 Build Production

### Android

```bash
eas build --platform android
```

### iOS

```bash
eas build --platform ios
```

## 🐛 Dépannage

### Erreur : Network Error lors du login

Si vous obtenez une erreur réseau lors de la connexion :

1. **Vérifier que le backend est démarré** sur le port 3000
2. **Utiliser l'adresse IP locale** au lieu de `localhost` dans la configuration API
3. **Vérifier que le Mac et l'appareil sont sur le même réseau Wi-Fi**
4. Voir le guide complet dans `TROUBLESHOOTING.md`

### Erreurs de dépendances

```bash
npx expo install --fix
```

### Réinitialiser le cache

```bash
npx expo start -c
```

### Erreurs Metro Bundler

```bash
rm -rf node_modules
npm install
npx expo start -c
```

## 📚 Documentation

- [Expo Documentation](https://docs.expo.dev/)
- [React Native Documentation](https://reactnative.dev/)
