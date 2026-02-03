# Assets de l'application BizTrack

Ce dossier contient les assets statiques de l'application mobile.

**Note** : Les références aux assets sont temporairement désactivées dans `app.json` pour permettre le développement sans ces fichiers. Une fois les assets créés, décommentez les lignes correspondantes dans `app.json`.

## Fichiers requis

### Icônes et images

1. **icon.png** (1024x1024px)
   - Icône principale de l'application
   - Format: PNG avec transparence
   - Utilisé pour l'icône de l'app sur iOS et Android

2. **splash.png** (1242x2436px recommandé)
   - Image de splash screen (écran de démarrage)
   - Format: PNG
   - Couleur de fond définie dans app.json: #ffffff

3. **adaptive-icon.png** (1024x1024px)
   - Icône adaptative pour Android
   - Format: PNG avec transparence
   - Utilisé pour Android adaptive icon

4. **favicon.png** (48x48px)
   - Favicon pour le support web
   - Format: PNG

## Génération rapide des assets

Pour créer rapidement des assets de placeholder, vous pouvez utiliser des outils en ligne :

1. **Pour les icônes** : https://www.favicon-generator.org/
2. **Pour le splash screen** : Créer une image simple avec votre logo centré

## Activation des assets

Une fois les fichiers créés dans ce dossier, décommentez les lignes correspondantes dans `app.json` :

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#ffffff"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#ffffff"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```
