# 🚀 Démarrage Rapide - BizTrack AI

## Option 1: Docker (Recommandé)

```bash
# 1. Copier le fichier d'environnement
cp .env.example .env

# 2. Démarrer tous les services
docker-compose up -d

# 3. Initialiser la base de données
cd backend-api
npx prisma migrate dev
npx prisma db seed

# 4. Accéder à l'API
# Swagger: http://localhost:3000/api/docs
# AI Engine: http://localhost:8001/docs
```

## Option 2: Installation Manuelle

### 1. Backend API

```bash
cd backend-api
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### 2. AI Engine

```bash
cd ai-engine
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

## Test de l'API

### Se connecter

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "owner@pharmacy.demo",
    "password": "Owner123!"
  }'
```

### Obtenir les produits

```bash
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Comptes de Test

- **Super Admin**: `superadmin@biztrack.ai` / `SuperAdmin123!`
- **Owner**: `owner@pharmacy.demo` / `Owner123!`
- **Staff**: `staff@pharmacy.demo` / `Staff123!`

## Prochaines Étapes

1. Consulter la documentation API: http://localhost:3000/api/docs
2. Explorer l'AI Engine: http://localhost:8001/docs
3. Configurer les providers de paiement dans `.env`
4. Personnaliser le branding de votre entreprise
