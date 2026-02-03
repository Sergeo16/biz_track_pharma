# Guide de débogage - Problème de connexion

## Problème
Le bouton de connexion ne réagit pas quand on clique dessus.

## Étapes de débogage

### 1. Vérifier les logs dans le terminal Metro

Quand vous cliquez sur le bouton "Connexion", vous devriez voir dans le terminal Metro (où vous avez lancé `npm start`) :

```
🔘 Bouton pressé!
🔵 handleLogin appelé
📧 Email: staff@pharmacy.demo
🔒 Password length: X
```

**Si vous ne voyez PAS ces logs** :
- Le bouton ne déclenche pas le handler `onPress`
- Problème possible avec `react-native-paper` Button
- Solution : Essayez le bouton de test (visible en mode développement)

**Si vous voyez ces logs mais que ça s'arrête** :
- Regardez où ça s'arrête pour identifier le problème

### 2. Vérifier que le backend est démarré

```bash
cd ../backend-api
npm run start:dev
```

Vous devriez voir :
```
🚀 BizTrack API is running on: http://localhost:3000/api
```

### 3. Tester l'API directement

Depuis votre Mac, testez si l'API répond :

```bash
curl http://192.168.100.13:3000/api/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"staff@pharmacy.demo","password":"votre_mot_de_passe"}'
```

**Si ça ne fonctionne pas** :
- Le backend n'est pas démarré
- L'adresse IP est incorrecte
- Le firewall bloque le port 3000

### 4. Vérifier l'adresse IP

```bash
ipconfig getifaddr en0
```

Assurez-vous que cette IP correspond à celle dans `src/services/authService.ts` (ligne 14).

### 5. Vérifier les logs complets

Dans le terminal Metro, cherchez les logs qui commencent par :
- 🔵 (handleLogin)
- 🔐 (AuthContext)
- 🌐 (authService)
- 📡 (requête réseau)
- ❌ (erreurs)

### 6. Tester avec le bouton de test

En mode développement, un bouton "Test Bouton" apparaît sous le bouton de connexion.
Si ce bouton fonctionne mais pas le bouton de connexion, le problème vient de la fonction `handleLogin`.

## Solutions possibles

### Solution 1 : Redémarrer avec cache nettoyé

```bash
cd mobile-app
rm -rf .expo node_modules/.cache
npx expo start --clear
```

### Solution 2 : Vérifier les erreurs JavaScript

Ouvrez le menu de débogage dans Expo Go :
- Secouez votre téléphone
- Appuyez sur "Debug Remote JS"
- Ouvrez la console du navigateur (Chrome DevTools)

### Solution 3 : Vérifier la version de react-native-paper

```bash
npm list react-native-paper
```

Si la version est incompatible, essayez :
```bash
npx expo install react-native-paper
```

### Solution 4 : Tester avec un bouton React Native standard

Si le problème persiste, le problème pourrait venir de `react-native-paper`. 
Dans ce cas, remplacez temporairement le bouton Paper par un bouton React Native standard pour tester.

## Logs attendus lors d'une connexion réussie

```
🔘 Bouton pressé!
🔵 handleLogin appelé
📧 Email: staff@pharmacy.demo
🔒 Password length: 8
✅ Validation OK, démarrage de la connexion...
🌐 authService.login appelé
📍 API_URL: http://192.168.100.13:3000/api
📧 Email: staff@pharmacy.demo
📤 Envoi de la requête POST à: http://192.168.100.13:3000/api/auth/login
✅ Réponse reçue: { status: 200, hasData: true, hasAccessToken: true }
🔐 AuthContext.login appelé avec: { email: 'staff@pharmacy.demo', passwordLength: 8 }
📡 Appel authService.login...
✅ authService.login réussi, résultat: { hasAccessToken: true, hasRefreshToken: true, hasUser: true }
💾 Tokens sauvegardés dans SecureStore
👤 User défini: { ... }
✅ Connexion réussie!
```

## Logs d'erreur typiques

### Erreur réseau
```
❌ Erreur dans authService.login: { message: 'Network Error', code: 'ERR_NETWORK' }
```

### Serveur introuvable
```
❌ Erreur dans authService.login: { message: 'timeout of 10000ms exceeded', code: 'ECONNABORTED' }
```

### Identifiants incorrects
```
❌ Erreur dans authService.login: { status: 401, response: { message: 'Invalid credentials' } }
```
