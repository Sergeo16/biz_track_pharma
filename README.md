# 🚀 BizTrack AI - Plateforme SaaS Multi-Tenant pour Entreprises Africaines

Plateforme de gestion d'entreprise intelligente avec IA pour pharmacies, supermarchés et PME en Afrique.

## 📋 Architecture

- **Backend API**: NestJS + TypeScript + Prisma + PostgreSQL
- **AI Engine**: Python FastAPI + Scikit-learn + Prophet
- **Mobile App**: React Native + Expo
- **Web Admin**: React + Vite + TailwindCSS + DaisyUI
- **Infrastructure**: Docker + Docker Compose

## 🏗️ Structure du Monorepo

```
biztrack/
├── backend-api/          # API NestJS principale
├── ai-engine/            # Microservice IA Python
├── mobile-app/           # Application React Native
├── web-admin/            # Panel d'administration web
├── shared-types/         # Types TypeScript partagés
├── docker-compose.yml    # Configuration Docker
└── .env.example          # Variables d'environnement
```

## 🚀 Démarrage Rapide

### Prérequis

- Node.js 20.19.4+ (requis pour Expo SDK 54)
- Python 3.10+
- Docker & Docker Compose
- PostgreSQL 14+

### Installation

1. **Cloner et installer les dépendances**

```bash
# Backend
cd backend-api
npm install

# AI Engine
cd ../ai-engine
python3 -m venv venv
source venv/bin/activate  # Sur Windows: venv\Scripts\activate
pip install -r requirements.txt
# Note: Gardez l'environnement virtuel activé pour les commandes suivantes

# Mobile App
cd ../mobile-app
# Installer Expo SDK 54 d'abord (nécessaire pour npx expo install)
npm install expo@~54.0.0 --legacy-peer-deps
# Installer React et React Native avec les versions exactes
npx expo install react@19.1.0 react-native@0.81.0
# Installer les autres dépendances Expo avec les bonnes versions
npx expo install react-native-screens react-native-safe-area-context @react-native-async-storage/async-storage expo-secure-store react-native-gesture-handler expo-notifications
# Installer les dépendances restantes
npm install --legacy-peer-deps

# Web Admin
cd ../web-admin
npm install
```

2. **Configurer l'environnement**

```bash
cp .env.example .env
# Éditer .env avec vos configurations
```

3. **Démarrer avec Docker Compose**

```bash
docker-compose up -d
```

4. **Initialiser la base de données**

```bash
cd backend-api
npx prisma migrate dev
npx prisma db seed
```

5. **Démarrer les services**

```bash
# Terminal 1: Backend API
cd backend-api
npm run start:dev

# Terminal 2: AI Engine
cd ai-engine
source venv/bin/activate  # Sur Windows: venv\Scripts\activate
python3 -m uvicorn main:app --reload --port 8001
# Ou si uvicorn est installé globalement:
# uvicorn main:app --reload --port 8001

# Terminal 3: Web Admin
cd web-admin
npm run dev

# Terminal 4: Mobile App (Expo)
cd mobile-app
npm start
```

**Note importante pour l'application mobile :**
- Le projet utilise **Expo SDK 54** (compatible avec Expo Go version actuelle)
- **Node.js 20.19.4+ est requis** pour Expo SDK 54. Vérifiez votre version avec `node --version`
- Si vous rencontrez des erreurs de compatibilité, exécutez `npx expo install --fix` pour corriger automatiquement les versions des packages
- Pour tester sur un appareil iOS, assurez-vous d'avoir Expo Go à jour depuis l'App Store
- Si vous avez des problèmes d'installation, utilisez `npm install --legacy-peer-deps` pour contourner les conflits de dépendances

**Note:** Pour l'AI Engine, assurez-vous d'avoir activé l'environnement virtuel Python avant de lancer uvicorn. Si vous obtenez l'erreur `command not found: uvicorn`, utilisez `python3 -m uvicorn` à la place.

## 👤 Comptes de Démonstration

### Super Admin
- Email: `superadmin@biztrack.ai`
- Password: `SuperAdmin123!`

### Company Owner
- Email: `owner@pharmacy.demo`
- Password: `Owner123!`

### Staff
- Email: `staff@pharmacy.demo`
- Password: `Staff123!`

## 🔐 Rôles Utilisateur

- **SUPER_ADMIN**: Contrôle global, configuration paiements, pricing, activation clients
- **COMPANY_OWNER**: Dashboard business, gestion abonnements, alertes, rapports
- **STAFF**: Accès restreint, saisie de données uniquement

## 💳 Providers de Paiement Supportés

- KKiaPay
- FedaPay
- BJ Pay

## 🧠 Modules IA

1. **Prédiction de Rupture de Stock**
2. **Optimisation d'Inventaire**
3. **Détection de Fraude & Anomalies**
4. **Assistant Business IA (Chat)**
5. **Générateur de Rapports Intelligents**

## 📱 Fonctionnalités

- ✅ Multi-tenant avec isolation complète
- ✅ Branding personnalisé par entreprise
- ✅ Système d'abonnement flexible
- ✅ Moteur d'alertes multi-canaux
- ✅ Dashboard avec KPIs en temps réel
- ✅ Import de données (Excel/CSV)
- ✅ Rapports PDF avec branding
- ✅ Mode hors-ligne (mobile)
- ✅ Multilingue (FR, EN, ZH)
- ✅ Thèmes personnalisables

## 📚 Documentation API

Une fois le backend démarré, accédez à:
- Swagger UI: `http://localhost:3000/api/docs`
- AI Engine Docs: `http://localhost:8001/docs`

## 🔒 Sécurité

- JWT avec refresh tokens
- Rate limiting
- Validation d'entrée
- Protection SQL injection
- Protection XSS
- Logs d'audit
- Chiffrement des secrets

## 📄 Licence

Propriétaire - Tous droits réservés
