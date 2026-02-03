# Guide de dépannage - BizTrack Mobile App

## Erreur : Network Error lors du login

### Problème
L'application ne peut pas se connecter au backend API.

### Solutions

1. **Vérifier que le backend est démarré**
   ```bash
   cd ../backend-api
   npm run start:dev
   ```
   Le backend doit être accessible sur `http://localhost:3000`
   
   **Vérifier que le backend répond** :
   ```bash
   curl http://localhost:3000/api
   # Devrait retourner un JSON avec les informations de l'API
   ```

2. **Vérifier l'adresse IP locale**
   Sur un appareil mobile réel, `localhost` ne fonctionne pas. Vous devez utiliser l'adresse IP locale de votre Mac.

   ```bash
   # Trouver votre adresse IP locale (Mac)
   ipconfig getifaddr en0
   
   # Ou pour toutes les interfaces
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

3. **Configurer l'URL de l'API**
   
   Option A : Utiliser le fichier `.env`
   ```bash
   cp .env.example .env
   # Éditer .env et mettre votre IP locale
   EXPO_PUBLIC_API_URL=http://192.168.100.13:3000/api
   ```
   
   Option B : Modifier directement dans `src/services/authService.ts`
   ```typescript
   return 'http://VOTRE_IP_LOCALE:3000/api';
   ```

4. **Vérifier que le Mac et l'appareil sont sur le même réseau Wi-Fi**

5. **Vérifier le firewall**
   Assurez-vous que le port 3000 n'est pas bloqué par le firewall macOS :
   ```bash
   # Vérifier les règles du firewall
   sudo /usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate
   ```

6. **Tester la connexion depuis l'appareil**
   Ouvrez Safari sur votre iPhone et essayez d'accéder à :
   `http://192.168.100.13:3000/api`
   
   Si cela ne fonctionne pas, le problème vient du réseau ou du firewall.

7. **Pour le simulateur iOS**
   Le simulateur iOS peut utiliser `localhost` directement :
   ```typescript
   // Dans authService.ts, pour le simulateur iOS
   if (Platform.OS === 'ios' && __DEV__) {
     return 'http://localhost:3000/api';
   }
   ```

8. **Vérifier les logs du backend**
   Quand vous essayez de vous connecter depuis l'app, vérifiez les logs du backend pour voir si la requête arrive.

## Erreur : Unable to resolve asset "./assets/icon.png"

### Problème
Les fichiers d'assets sont manquants ou le cache Metro contient encore des références obsolètes.

### Solution

1. **Nettoyer le cache Metro et redémarrer** :
   ```bash
   # Arrêter le serveur Metro (Ctrl+C)
   # Nettoyer le cache
   npx expo start --clear
   
   # Ou nettoyer manuellement
   rm -rf .expo
   rm -rf node_modules/.cache
   npx expo start
   ```

2. **Vérifier que `app.json` n'a plus de références aux assets** :
   Le fichier `app.json` ne doit plus contenir de propriétés `icon`, `splash.image`, `android.adaptiveIcon.foregroundImage`, ou `web.favicon` tant que les assets ne sont pas créés.

3. **Créer les fichiers d'assets requis** (optionnel) :
   Une fois les assets créés dans le dossier `assets/`, vous pouvez les réactiver dans `app.json` :
   - `icon.png` (1024x1024px)
   - `splash.png` (1242x2436px)
   - `adaptive-icon.png` (1024x1024px)
   - `favicon.png` (48x48px)
   
   Voir `assets/README.md` pour plus de détails.

## Erreur : Unable to resolve "react-native-web/dist/exports/AppRegistry"

### Problème
Le package `react-native-web` n'est pas installé pour le support web.

### Solution

```bash
npm install react-native-web@^0.21.2 --legacy-peer-deps
```

**Note** : `react-native-web` n'a pas encore de support officiel pour React 19, mais fonctionne avec `--legacy-peer-deps`. Le support web peut avoir des limitations jusqu'à ce qu'une version officielle compatible soit publiée.

## Erreur : ERESOLVE unable to resolve dependency tree avec react-native-web

### Problème
Conflit de dépendances entre React 19 et react-native-web.

### Solution

Utiliser `--legacy-peer-deps` lors de l'installation :

```bash
npm install --legacy-peer-deps
```

Ou installer react-native-web séparément :

```bash
npm install react-native-web@^0.21.2 --legacy-peer-deps
```

## Erreur : i18next::pluralResolver

### Problème
Avertissement sur Intl.PluralRules (non bloquant).

### Solution

L'avertissement est maintenant résolu en utilisant `compatibilityJSON: 'v3'` dans la configuration i18next. Cela évite le besoin d'un polyfill Intl.PluralRules.

Si vous voyez toujours l'avertissement, c'est normal - i18next utilisera automatiquement le format v3 en fallback.

## Vérification de la configuration

### Checklist

- [ ] Backend démarré sur le port 3000
- [ ] Adresse IP locale correcte dans la configuration
- [ ] Mac et appareil mobile sur le même réseau Wi-Fi
- [ ] Port 3000 non bloqué par le firewall
- [ ] Assets créés dans le dossier `assets/`
- [ ] Variables d'environnement configurées (si utilisées)
