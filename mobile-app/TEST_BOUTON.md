# Test du bouton de connexion

## Vérifications à faire

### 1. Vérifier que l'application est bien chargée

Dans le terminal Metro (où vous avez lancé `npm start`), vous devriez voir :
- `iOS Bundled` ou `Android Bundled` avec succès
- Pas d'erreurs rouges

### 2. Tester les boutons dans l'ordre

Sur votre téléphone, vous devriez maintenant voir **3 boutons** :

1. **Bouton "Connexion"** (violet, Paper)
2. **Bouton "Connexion (Alt)"** (violet, TouchableOpacity)
3. **Bouton "Test Bouton"** (vert, seulement en développement)

### 3. Tester chaque bouton et vérifier les logs

**Test 1 : Bouton "Test Bouton" (vert)**
- Cliquez dessus
- **Résultat attendu** : Une Alert devrait apparaître avec "Le bouton fonctionne!"
- **Dans les logs Metro** : Vous devriez voir `🔘 Bouton test pressé`

**Si ce bouton ne fonctionne pas** :
- Problème avec les touches tactiles sur votre téléphone
- Problème avec React Native lui-même
- Solution : Redémarrer Expo Go

**Test 2 : Bouton "Connexion (Alt)" (TouchableOpacity)**
- Remplissez l'email et le mot de passe
- Cliquez sur ce bouton
- **Dans les logs Metro** : Vous devriez voir :
  ```
  🔘 Bouton TouchableOpacity pressé!
  🔵 handleLogin appelé
  📧 Email: staff@pharmacy.demo
  🔒 Password length: X
  ```

**Si vous voyez ces logs** :
- Le bouton fonctionne !
- Le problème vient peut-être de la validation ou de la connexion réseau

**Si vous ne voyez PAS ces logs** :
- Le bouton ne déclenche pas le handler
- Problème possible avec TouchableOpacity

**Test 3 : Bouton "Connexion" (Paper)**
- Cliquez sur ce bouton
- **Dans les logs Metro** : Vous devriez voir :
  ```
  🔘 Bouton Paper pressé!
  🔵 handleLogin appelé
  ```

**Si vous ne voyez PAS ces logs** :
- Le problème vient de `react-native-paper` Button
- Utilisez le bouton alternatif (TouchableOpacity) à la place

### 4. Logs complets attendus lors d'une connexion réussie

Si tout fonctionne, vous devriez voir dans les logs Metro :

```
🔘 Bouton TouchableOpacity pressé!  (ou Bouton Paper pressé!)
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

### 5. Erreurs possibles et solutions

**Erreur : Aucun log n'apparaît quand je clique**
- Le bouton ne déclenche pas le handler
- Solution : Utilisez le bouton alternatif (TouchableOpacity)

**Erreur : "Network Error"**
- Le backend n'est pas accessible depuis votre téléphone
- Vérifiez :
  1. Backend démarré : `cd ../backend-api && npm run start:dev`
  2. Même réseau Wi-Fi pour Mac et téléphone
  3. IP correcte dans `src/services/authService.ts` (ligne 14)
  4. Firewall macOS ne bloque pas le port 3000

**Erreur : "timeout of 10000ms exceeded"**
- Le backend ne répond pas dans les 10 secondes
- Vérifiez que le backend est bien démarré et répond

**Erreur : "401 Unauthorized"**
- Email ou mot de passe incorrect
- Vérifiez les identifiants dans la base de données

## Actions immédiates

1. **Ouvrez le terminal Metro** (celui où vous avez lancé `npm start`)
2. **Sur votre téléphone**, cliquez sur le bouton "Test Bouton" (vert)
3. **Regardez les logs** dans le terminal Metro
4. **Partagez-moi** ce que vous voyez dans les logs

Si aucun log n'apparaît, cela signifie que le problème vient du bouton lui-même, pas de la logique de connexion.
