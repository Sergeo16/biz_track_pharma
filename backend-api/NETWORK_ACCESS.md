# 🌐 Configuration d'Accès Réseau - Backend API

## Problème Résolu

Le backend écoutait uniquement sur `localhost`, ce qui empêchait l'application mobile de s'y connecter depuis le réseau local.

## Solution Appliquée

✅ **Modification de `main.ts`** : Le backend écoute maintenant sur `0.0.0.0` (toutes les interfaces réseau) au lieu de `localhost`.

## Configuration

Le backend est maintenant accessible depuis :
- **Localhost** : `http://localhost:3000/api`
- **Réseau local** : `http://192.168.100.13:3000/api` (ou votre IP locale)

## CORS

Le CORS est déjà configuré pour autoriser toutes les origines en développement (`origin: true`), ce qui permet à l'application mobile de se connecter.

## Redémarrage Requis

**IMPORTANT** : Vous devez redémarrer le backend pour que les changements prennent effet :

```bash
cd backend-api
npm run start:dev
```

## Vérification

Pour vérifier que le backend est accessible depuis le réseau local :

```bash
# Depuis votre Mac
curl http://192.168.100.13:3000/api

# Ou depuis votre téléphone (dans un navigateur)
# http://192.168.100.13:3000/api
```

Vous devriez voir une réponse JSON avec les informations de l'API.

## Dépannage

Si l'application mobile ne peut toujours pas se connecter :

1. **Vérifiez que le backend est démarré** :
   ```bash
   lsof -ti:3000
   ```

2. **Vérifiez votre adresse IP locale** :
   ```bash
   ipconfig getifaddr en0  # Sur Mac
   # ou
   ifconfig | grep "inet " | grep -v 127.0.0.1
   ```

3. **Vérifiez le firewall** :
   - Assurez-vous que le port 3000 n'est pas bloqué par le firewall macOS

4. **Vérifiez que le téléphone et le Mac sont sur le même réseau Wi-Fi**

5. **Mettez à jour l'URL dans l'application mobile** si votre IP a changé :
   - Modifiez `EXPO_PUBLIC_API_URL` dans `.env` de `mobile-app`
   - Ou modifiez directement dans `src/services/api.ts`
