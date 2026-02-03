# Guide de Migration vers Expo SDK 54

## Problèmes identifiés

1. **Version de Node.js** : Expo SDK 54 nécessite Node.js >= 20.19.4
   - Votre version actuelle : v20.14.0
   - Solution : Mettre à jour Node.js vers la dernière version LTS

2. **Conflits de dépendances** : Conflits entre `@types/react` et les packages React Native

3. **Module expo non installé** : Après la migration, le module expo doit être réinstallé

## Étapes de migration

### 1. Mettre à jour Node.js (OBLIGATOIRE)

```bash
# Vérifier la version actuelle
node --version

# Si vous utilisez nvm (recommandé)
nvm install 20.19.4
nvm use 20.19.4

# Ou télécharger depuis nodejs.org
# https://nodejs.org/
```

### 2. Nettoyer l'installation actuelle

```bash
cd mobile-app
rm -rf node_modules package-lock.json
```

### 3. Installer Expo SDK 54 et les dépendances

```bash
# ÉTAPE 1 : Installer Expo d'abord (nécessaire pour npx expo install)
npm install expo@~54.0.0 --legacy-peer-deps

# ÉTAPE 2 : Installer React et React Native avec les versions exactes
npx expo install react@19.1.0 react-native@0.81.0

# ÉTAPE 3 : Installer les packages Expo compatibles
npx expo install react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage expo-secure-store react-native-gesture-handler expo-notifications

# ÉTAPE 4 : Installer les autres dépendances du package.json
npm install --legacy-peer-deps
```

### 4. Vérifier l'installation

```bash
# Vérifier que tout est correct
npx expo install --fix

# Démarrer l'application
npm start
```

## Résolution des problèmes courants

### Erreur : "expo: command not found"

```bash
# Réinstaller Expo CLI globalement (optionnel)
npm install -g expo-cli

# Ou utiliser npx (recommandé)
npx expo start
```

### Erreur : "ERESOLVE could not resolve"

```bash
# Utiliser --legacy-peer-deps pour contourner les conflits
npm install --legacy-peer-deps
```

### Erreur : "Unsupported engine"

- Assurez-vous d'avoir Node.js >= 20.19.4
- Les warnings peuvent être ignorés si vous avez une version proche (20.14+), mais il est recommandé de mettre à jour

### Erreur : "Cannot determine the project's Expo SDK version"

Cette erreur survient car `npx expo install` nécessite que `expo` soit déjà installé.

```bash
# Solution : Installer Expo d'abord avec npm
npm install expo@~54.0.0 --legacy-peer-deps

# Ensuite, vous pouvez utiliser npx expo install pour les autres packages
npx expo install react@19.1.0 react-native@0.81.0
```

## Vérification finale

Une fois la migration terminée, vous devriez pouvoir :

1. ✅ Démarrer l'application avec `npm start`
2. ✅ Scanner le QR code avec Expo Go (SDK 54)
3. ✅ Voir l'application s'afficher sur votre appareil iOS

## Support

Si vous rencontrez toujours des problèmes après avoir suivi ce guide :

1. Vérifiez que Node.js est >= 20.19.4
2. Vérifiez que vous avez supprimé `node_modules` et `package-lock.json`
3. Réessayez les étapes 2-4
4. Consultez la documentation officielle : https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/
