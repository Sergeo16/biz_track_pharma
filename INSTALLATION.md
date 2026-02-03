# 📦 Guide d'Installation - BizTrack AI

## Prérequis

- **Node.js** 18+ ([Télécharger](https://nodejs.org/))
- **Python** 3.10+ ([Télécharger](https://www.python.org/downloads/))
- **PostgreSQL** 14+ ([Télécharger](https://www.postgresql.org/download/))
- **Docker & Docker Compose** (optionnel mais recommandé)
- **Git**

## Installation Rapide avec Docker

### 1. Cloner le projet

```bash
git clone <repository-url>
cd biz_track_pharma
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
# Éditer .env avec vos configurations
```

### 3. Démarrer avec Docker Compose

```bash
docker-compose up -d
```

Cela démarre automatiquement:
- PostgreSQL
- Redis
- Backend API
- AI Engine
- Celery Worker & Beat

### 4. Initialiser la base de données

```bash
cd backend-api
npx prisma migrate dev
npx prisma db seed
```

### 5. Accéder aux services

- **Backend API**: http://localhost:3000/api
- **Swagger Docs**: http://localhost:3000/api/docs
- **AI Engine**: http://localhost:8001/docs

## Installation Manuelle

### Backend API

```bash
cd backend-api
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run start:dev
```

### AI Engine

```bash
cd ai-engine
python3 -m venv venv
source venv/bin/activate  # Sur Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

### PostgreSQL Setup

```sql
CREATE DATABASE biztrack_db;
CREATE USER biztrack WITH PASSWORD 'password123';
GRANT ALL PRIVILEGES ON DATABASE biztrack_db TO biztrack;
```

### Redis Setup

```bash
# macOS
brew install redis
brew services start redis

# Linux
sudo apt-get install redis-server
sudo systemctl start redis

# Windows
# Télécharger depuis https://redis.io/download
```

## Configuration

### Variables d'environnement importantes

```env
# Database
DATABASE_URL=postgresql://biztrack:password123@localhost:5432/biztrack_db

# JWT Secrets (GÉNÉRER DES VALEURS SÉCURISÉES EN PRODUCTION!)
JWT_SECRET=your-super-secret-jwt-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-chars

# AI Engine
AI_ENGINE_URL=http://localhost:8001
AI_ENGINE_API_KEY=ai-engine-secret-key

# Payment Providers (configurer selon vos besoins)
KKIAPAY_API_KEY=your-key
FEDAPAY_API_KEY=your-key
BJPAY_API_KEY=your-key
```

## Comptes de Démonstration

Après le seed, vous pouvez vous connecter avec:

### Super Admin
- Email: `superadmin@biztrack.ai`
- Password: `SuperAdmin123!`

### Company Owner
- Email: `owner@pharmacy.demo`
- Password: `Owner123!`

### Staff
- Email: `staff@pharmacy.demo`
- Password: `Staff123!`

## Dépannage

### Erreur "python: command not found"
Sur macOS/Linux, utilisez `python3` au lieu de `python`.

### Erreur de connexion à la base de données
Vérifiez que PostgreSQL est démarré et que les credentials dans `.env` sont corrects.

### Erreur "Port already in use"
Changez les ports dans `.env` ou arrêtez les services qui utilisent ces ports.

### Problèmes avec Prisma
```bash
cd backend-api
npx prisma generate
npx prisma migrate reset  # ATTENTION: supprime toutes les données
```

## Support

Pour toute question, consultez la documentation API sur http://localhost:3000/api/docs
