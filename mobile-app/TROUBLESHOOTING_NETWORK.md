# 🔧 Dépannage Erreur Réseau - Application Mobile

## Erreur : "Network Error" lors de la connexion

Si vous voyez l'erreur `AxiosError: Network Error` lors de la connexion, suivez ces étapes :

## ✅ Checklist de Vérification

### 1. Backend Démarré et Accessible

Vérifiez que le backend est démarré et écoute sur toutes les interfaces :

```bash
cd backend-api
npm run start:dev
```

Vous devriez voir :
```
🚀 BizTrack API is running on: http://0.0.0.0:3000/api
🌐 Accessible depuis le réseau local sur: http://192.168.100.13:3000/api
```

### 2. Vérifier l'Adresse IP Locale

Sur Mac, trouvez votre adresse IP :

```bash
ipconfig getifaddr en0
```

Ou :

```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

### 3. Tester la Connexion depuis le Mac

```bash
curl http://192.168.100.13:3000/api
```

Vous devriez recevoir une réponse JSON.

### 4. Tester depuis le Téléphone

Ouvrez Safari sur votre iPhone et allez à :
```
http://192.168.100.13:3000/api
```

Vous devriez voir la réponse JSON de l'API.

### 5. Vérifier le Firewall macOS

1. Ouvrez **Préférences Système** > **Sécurité et confidentialité** > **Firewall**
2. Assurez-vous que le firewall n'est pas trop restrictif
3. Si nécessaire, ajoutez une exception pour Node.js

### 6. Vérifier le Réseau Wi-Fi

- Le téléphone et le Mac doivent être sur **le même réseau Wi-Fi**
- Évitez les réseaux invités ou isolés

### 7. Mettre à Jour l'URL dans l'Application

Si votre IP a changé, mettez à jour dans `mobile-app/src/services/api.ts` :

```typescript
// Remplacer 192.168.100.13 par votre IP actuelle
return 'http://VOTRE_IP:3000/api';
```

Ou créez un fichier `.env` dans `mobile-app/` :

```env
EXPO_PUBLIC_API_URL=http://192.168.100.13:3000/api
```

### 8. Redémarrer Metro avec Cache Vide

```bash
cd mobile-app
npx expo start --clear
```

## 🔍 Logs de Débogage

Les logs dans Metro devraient montrer :
- ✅ `API_URL: http://192.168.100.13:3000/api`
- ✅ Les requêtes HTTP avec leurs statuts
- ❌ Les erreurs réseau avec détails

## 📱 Test sur l'Appareil

1. Scannez le QR code avec Expo Go
2. Entrez vos identifiants
3. Regardez les logs dans le terminal Metro
4. Vérifiez les erreurs affichées

## ⚠️ Erreurs Communes

### "Network Error" sans détails
- Le backend n'est pas démarré
- L'IP est incorrecte
- Le firewall bloque la connexion

### "Connection refused"
- Le backend n'écoute pas sur `0.0.0.0`
- Le port 3000 est bloqué

### "Timeout"
- Le backend répond trop lentement
- Problème de réseau

## 🆘 Si Rien ne Fonctionne

1. Redémarrez le backend
2. Redémarrez Metro avec `--clear`
3. Redémarrez Expo Go sur le téléphone
4. Vérifiez que vous êtes sur le même réseau Wi-Fi
5. Essayez avec l'IP `localhost` si vous testez sur simulateur iOS
