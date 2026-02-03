# ✅ Correction du Service API - Application Mobile

## Problème Résolu

L'erreur `Unable to resolve "../services/api"` était due au fait que le fichier `src/services/api.ts` n'existait pas.

## Solution Appliquée

✅ **Fichier créé** : `src/services/api.ts`

Ce fichier fournit une instance axios configurée pour l'application mobile avec :

1. **Détection automatique de l'URL API** :
   - Utilise `EXPO_PUBLIC_API_URL` si défini dans `.env`
   - Sinon, utilise l'adresse IP locale (`192.168.100.13:3000/api`) pour iOS/Android
   - Utilise `localhost:3000/api` pour le web

2. **Gestion automatique des tokens** :
   - Ajoute automatiquement le token d'authentification à chaque requête
   - Gère le refresh token automatiquement en cas d'expiration

3. **Intercepteurs** :
   - Request interceptor : Ajoute le token JWT
   - Response interceptor : Gère le refresh automatique et les erreurs 401

## Fichiers Utilisant le Service API

- ✅ `src/screens/DashboardScreen.tsx`
- ✅ `src/screens/ProductsScreen.tsx`
- ✅ `src/screens/SalesScreen.tsx`
- ✅ `src/screens/AlertsScreen.tsx`

## Configuration

Le service API utilise `expo-secure-store` pour stocker les tokens de manière sécurisée.

## Note sur react-dom

Expo recommande `react-dom@19.1.0` (exactement cette version). Si vous voyez un avertissement sur la version, exécutez :

```bash
npm install react-dom@19.1.0 --legacy-peer-deps
```

## Test

Après avoir créé le fichier, redémarrez Metro :

```bash
npx expo start --clear
```

L'application devrait maintenant démarrer sans erreurs de résolution de modules.
