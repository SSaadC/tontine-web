# TontineWeb — Plateforme de Gestion de Tontines Collaboratives

Application web temps réel de gestion d'épargne collective (tontine) développée dans le cadre du module de Génie Logiciel / Développement Web à l'**INPT** (Filière **SUD — Systèmes Ubiquitaires et Distribués**).

---

## 1. Équipe & Répartition des Rôles

| Membre | Rôle & Responsabilités |
| :--- | :--- |
| **Saassai Saad** | **Backend, Architecture MVC, Base de données & Temps réel**<br>• Configuration serveur (`app.js`, `server.js`), MySQL & modèles Sequelize (`User`, `Tontine`, `Membership`, `Contribution`).<br>• Implémentation des Design Patterns (**Singleton**, **Strategy**, **Observer**).<br>• Serveur WebSocket (`ws`) et logique métier des tours et cotisations.<br>• Squelettes fonctionnels HTML/JS initiaux pour valider l'intégration. |
| **Oussamat Zainoudine** | **Front-end, Design UI/UX & Scénario de démonstration**<br>• Personnalisation et amélioration visuelle des pages HTML5 / CSS3 / Bootstrap 5 (`public/`).<br>• Enrichissement du style (`public/css/style.css`), ergonomie, messages de confirmation et expérience utilisateur.<br>• Préparation des comptes et données de test pour la soutenance. |

---

## 2. Architecture & Stack Technique

L'application repose sur une architecture **MVC (Modèle - Vue - Contrôleur)** découplée :
- **Backend** : Node.js, Express.js, `express-session`, `bcryptjs`
- **Base de données** : MySQL avec ORM **Sequelize**
- **Temps réel** : WebSockets natifs via la bibliothèque **`ws`**
- **Frontend** : HTML5, CSS3, Bootstrap 5 (CDN) et Vanilla JavaScript (`fetch` API + client `WebSocket`) servis en fichiers statiques depuis `public/` (remplaçant EJS pour une intégration API/WebSocket directe et plus rapide).

### Arborescence du projet

```
tontine-web/
├── config/
│   └── database.js                # Export de l'instance Sequelize (via Singleton)
├── controllers/
│   ├── authController.js          # Inscription, connexion, déconnexion, session (/me)
│   ├── contributionController.js  # Paiement d'une cotisation
│   ├── dashboardController.js     # Liste, création, adhésion et détails d'une tontine
│   ├── memberController.js        # Liste des membres d'une tontine
│   └── tourController.js          # Démarrage d'une tontine et tirage des tours
├── middlewares/
│   └── authMiddleware.js          # Protection des routes privées (isAuthenticated)
├── models/
│   ├── index.js                   # Relations Sequelize et export des modèles
│   ├── User.js                    # Utilisateurs
│   ├── Tontine.js                 # Groupes de tontine (montant, code, statut, tour actuel)
│   ├── Membership.js              # Appartenance User <-> Tontine (rôle, ordre de passage)
│   └── Contribution.js            # Historique des paiements par tour et stratégie utilisée
├── patterns/
│   ├── singleton/
│   │   └── DatabaseSingleton.js   # Pattern Singleton : connexion unique MySQL
│   ├── strategy/
│   │   ├── PaymentStrategy.js     # Pattern Strategy : interface + PaymentContext
│   │   ├── CashPayment.js         # Stratégie paiement en espèces
│   │   ├── CardPayment.js         # Stratégie paiement par carte
│   │   └── BitcoinPayment.js      # Stratégie paiement Bitcoin
│   └── observer/
│       ├── EventBus.js            # Pattern Observer : bus d'événements central
│       ├── AuditSubscriber.js     # Observateur : journalisation console des événements
│       └── WebSocketSubscriber.js # Observateur : diffusion temps réel via WebSocket
├── public/                        # <-- ZONE FRONT-END (Oussamat)
│   ├── index.html                 # Page Connexion / Inscription
│   ├── dashboard.html             # Tableau de bord (Créer / Rejoindre / Mes tontines)
│   ├── tontine.html               # Espace tontine (Membres, Tours, Paiement, Flux live)
│   ├── css/
│   │   └── style.css              # Feuille de style personnalisée
│   └── js/
│       ├── auth.js                # Appels API /api/auth/*
│       ├── dashboard.js           # Appels API /api/dashboard/*
│       └── tontine.js             # Appels API tours/paiements + connexion WebSocket
├── routes/
│   ├── authRoutes.js
│   ├── contributionRoutes.js
│   ├── dashboardRoutes.js
│   ├── memberRoutes.js
│   └── tourRoutes.js
├── services/
│   ├── contributionService.js     # Orchestration Strategy + BDD + Observer
│   └── tourService.js             # Tirage aléatoire des tours et passage au tour suivant
├── websocket/
│   └── wsServer.js                # Gestion des salons WebSocket par tontine
├── .env.example                   # Modèle de configuration environnement
├── app.js                         # Configuration Express, middlewares, routes et observers
└── server.js                      # Point d'entrée : HTTP + WebSocket + sync MySQL
```

---

## 3. Installation & Lancement en local

### Étape 1 : Récupérer le projet et installer les dépendances
```bash
git pull origin main
npm install
```

### Étape 2 : Créer la base de données MySQL
Ouvre ton terminal MySQL ou MySQL Workbench et exécute :
```sql
CREATE DATABASE IF NOT EXISTS tontine_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Étape 3 : Configurer le fichier `.env`
Copie `.env.example` vers `.env` à la racine du projet et renseigne tes identifiants MySQL :
```env
PORT=3000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=ton_mot_de_passe_mysql
DB_NAME=tontine_db
SESSION_SECRET=tontine_secret_key_2026
```

### Étape 4 : Démarrer le serveur
```bash
node server.js
```
Tu dois voir dans le terminal :
- `Base de données MySQL synchronisée avec Sequelize.`
- `Serveur TontineWeb lancé sur http://localhost:3000`

---

## 4. Guide pour Oussamat — Quoi modifier et quoi ne pas toucher ?

Tout le fonctionnement technique (formulaires, requêtes API, WebSockets en direct) est **déjà opérationnel**. Ta mission consiste à rendre l'interface belle, claire et agréable pour la démo de demain.

### Ce que tu peux librement modifier et enrichir :
1. **`public/css/style.css`** :
   - Ajoute ta palette de couleurs, typographie, ombres, animations légères, cartes personnalisées et styles pour le fil d'actualité en direct (`#liveFeed`).
2. **La mise en page et le design dans `public/index.html`, `public/dashboard.html`, `public/tontine.html`** :
   - Tu peux ajouter des icônes (Bootstrap Icons / FontAwesome), des bannières explicatives, des cartes récapitulatives (ex. cagnotte totale = `cotisation × nombre de membres`), améliorer la navbar, le footer et le responsive mobile.
3. **Les textes, labels et badges dans `public/js/dashboard.js` et `public/js/tontine.js`** :
   - Tu peux améliorer l'affichage HTML généré pour les cartes de tontines ou les lignes du tableau des membres.

### Règle d'or — Ne supprime pas ces `id` HTML :
Les fichiers `public/js/*.js` ciblent ces identifiants exacts pour envoyer les requêtes au serveur. Garde-les intacts dans ton HTML :
- **`index.html`** : `#loginForm`, `#loginEmail`, `#loginPassword`, `#registerForm`, `#regName`, `#regEmail`, `#regPassword`, `#authAlert`
- **`dashboard.html`** : `#userNameDisplay`, `#logoutBtn`, `#createTontineForm`, `#tontineName`, `#tontineAmount`, `#tontineMaxMembers`, `#joinTontineForm`, `#inviteCode`, `#tontinesList`
- **`tontine.html`** : `#tontineTitle`, `#tontineCodeBadge`, `#tontineMeta`, `#startTontineBtn`, `#paymentMethod`, `#payBtn`, `#membersTableBody`, `#wsStatus`, `#liveFeed`

---

## 5. Référence des Routes API (Backend)

Toutes les routes (hors `/api/auth/login` et `/api/auth/register`) nécessitent une session active.

| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Créer un compte (`{ name, email, password }`) |
| `POST` | `/api/auth/login` | Se connecter (`{ email, password }`) |
| `POST` | `/api/auth/logout` | Fermer la session |
| `GET` | `/api/auth/me` | Récupérer l'utilisateur connecté |
| `GET` | `/api/dashboard/tontines` | Lister les tontines de l'utilisateur |
| `POST` | `/api/dashboard/tontines` | Créer une tontine (`{ name, amount, maxMembers }`) |
| `POST` | `/api/dashboard/tontines/join` | Rejoindre via code (`{ inviteCode }`) |
| `GET` | `/api/dashboard/tontines/:id` | Détails d'une tontine, membres et statut des paiements |
| `POST` | `/api/tours/:tontineId/start` | Démarrer la tontine et tirer aléatoirement l'ordre des tours (Admin) |
| `POST` | `/api/contributions/:tontineId/pay` | Payer la cotisation du tour (`{ paymentMethod: "CASH" \| "CARD" \| "BITCOIN" }`) |

---

## 6. Scénario de Démonstration (Soutenance)

1. **Ouvrir deux fenêtres navigateur** côte à côte sur `http://localhost:3000` (session normale + navigation privée).
2. **Créer les comptes** des membres (ex. Saad et Oussamat).
3. **Créer une tontine** depuis le compte de Saad et partager le **code d'invitation**.
4. **Rejoindre la tontine** depuis la seconde fenêtre avec le code.
5. **Lancer les tours** (bouton Admin) : observer l'attribution aléatoire de l'ordre (`1..N`) et la notification **WebSocket en direct** sur les deux écrans.
6. **Effectuer les paiements** avec différents modes (**Espèces**, **Carte**, **Bitcoin**) pour démontrer le pattern **Strategy**, la mise à jour temps réel (**Observer**) et le passage automatique au tour suivant.