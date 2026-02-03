# Backend API - BizTrack AI

## Configuration

Le fichier `.env` doit être présent dans ce répertoire. Vous pouvez le copier depuis la racine :

```bash
cp ../.env .env
```

## Commandes Prisma

```bash
# Générer le client Prisma
npm run prisma:generate

# Créer et appliquer les migrations
npm run prisma:migrate

# Peupler la base de données avec des données de test
npm run prisma:seed

# Ouvrir Prisma Studio (interface graphique)
npm run prisma:studio
```

## Démarrage

```bash
# Développement
npm run start:dev

# Production
npm run start:prod
```

## Documentation API

Une fois le serveur démarré, accédez à :
- Swagger UI: http://localhost:3000/api/docs
