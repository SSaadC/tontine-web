# Plateforme Web de Gestion de Tontine (MVP)

Application pédagogique réalisée en binôme dans le cadre du module **« Architectures logicielles et Middleware »** (encadrant : M. Hassan FARSI).

---

## 1. Stack Technique & Architecture
* **Backend :** Node.js, Express.js (Architecture **MVC + Services**)
* **Frontend :** EJS, Bootstrap 5, JavaScript natif
* **Base de données :** MySQL & Sequelize (ORM)
* **Temps réel :** WebSocket natif (`ws`) authentifié via `express-session`
* **Design Patterns obligatoires :**
  1. **Singleton :** Instance unique de connexion BDD (`patterns/singleton/DatabaseSingleton.js`)
  2. **Strategy :** Modes de paiement simulés (`patterns/strategy/PaymentStrategy.js` → Cash, Card, Bitcoin)
  3. **Observer :** Bus d'événements découplé (`patterns/observer/EventBus.js` → Journalisation + WebSocket)

---

## 2. Installation et démarrage rapide

1. Cloner le dépôt et installer les dépendances :
   ```bash
   git clone <URL_DU_REPO>
   cd tontine-web
   npm install
   ```
2. Copier `.env.example` vers `.env` et renseigner vos identifiants MySQL locaux (`DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `SESSION_SECRET`).
3. Lancer le serveur en mode développement :
   ```bash
   npx nodemon server.js
   ```

---

## 3. Répartition des tâches en binôme

### Oussamat Zainoudine — Branche Git : `feature/backend-patterns`
* **1. Design Pattern Singleton (`patterns/singleton/` & `config/`) :**
  * Implémenter `DatabaseSingleton.js` (instance unique Sequelize).
  * Configurer `config/database.js` pour utiliser ce Singleton.
* **2. Base de données & Modèles Sequelize (`models/`) :**
  * Créer les 7 modèles : `User.js`, `Member.js`, `Cycle.js`, `Tour.js`, `Contribution.js`, `Payment.js`, `ActivityLog.js`.
  * Définir les relations dans `models/index.js`.
* **3. Design Pattern Strategy (`patterns/strategy/`) :**
  * Créer l'interface `PaymentStrategy.js` avec la méthode `pay(amount, currency)`.
  * Implémenter les 3 stratégies simulées : `CashPayment.js` (validation manuelle/directe), `CardPayment.js` (simulation bac à sable), `BitcoinPayment.js` (simulation testnet).
* **4. Services Métier (`services/`) :**
  * `tourService.js` : création des tours, changement de statut et calcul des totaux validés côté serveur.
  * `contributionService.js` : vérification anti-doublon (1 cotisation validée max par membre et par tour), appel à `PaymentStrategy`, sauvegarde en base MySQL, puis émission de l'événement `ContributionRecorded` sur `EventBus`.
* **5. Authentification (`controllers/authController.js`, `middlewares/authMiddleware.js`, `routes/authRoutes.js`) :**
  * Gestion de la connexion/déconnexion (`bcrypt` + `express-session`) et protection des routes selon le rôle (`ADMIN`, `TRESORIER`, `MEMBRE`).

### Saassai Saad — Branche Git : `feature/mvc-ws-ui`
* **1. Design Pattern Observer (`patterns/observer/`) :**
  * Créer `EventBus.js` (instance `EventEmitter` partagée).
  * Créer `AuditSubscriber.js` (écoute `ContributionRecorded` et `TourUpdated` pour écrire dans `ActivityLog`).
  * Créer `WebSocketSubscriber.js` (écoute les événements et déclenche l'envoi temps réel).
* **2. Middleware WebSocket (`websocket/wsServer.js`) :**
  * Serveur WebSocket (`ws`) authentifié via le partage de session Express (`sessionParser`).
  * Diffusion filtrée des événements (`cotisation.enregistree`) vers les clients autorisés.
* **3. Contrôleurs & Routes MVC (`controllers/`, `routes/`) :**
  * `memberController.js` & `memberRoutes.js` (CRUD des membres).
  * `tourController.js` & `tourRoutes.js` (gestion des cycles et tours).
  * `contributionController.js` & `contributionRoutes.js` (saisie des cotisations via `contributionService`).
  * `dashboardController.js` & `dashboardRoutes.js` (affichage du tableau de bord).
* **4. Vues & Interface Temps Réel (`views/`, `public/js/dashboard.js`) :**
  * Créer les vues EJS/Bootstrap (connexion, membres, tours, cotisations, tableau de bord).
  * Coder le script client `public/js/dashboard.js` pour actualiser les compteurs et activités sans rechargement de page.

---

## 4. Contrat d'Interface Technique (Accords entre nos deux codes)

Pour éviter tout conflit lors de la fusion de nos branches, nous respectons strictement ces noms et formats :

### A. Schéma des 7 Modèles Sequelize (attributs en `camelCase`)
* **User :** `id`, `login`, `passwordHash`, `role` (`'ADMIN'`, `'TRESORIER'`, `'MEMBRE'`), `createdAt`
* **Member :** `id`, `fullName`, `contact`, `status` (`'ACTIF'`, `'INACTIF'`), `createdAt`
* **Cycle :** `id`, `label`, `startDate`, `endDate`, `status` (`'PLANIFIE'`, `'OUVERT'`, `'CLOTURE'`)
* **Tour :** `id`, `cycleId`, `beneficiaryMemberId`, `date`, `amountLimit`, `status` (`'PLANIFIE'`, `'OUVERT'`, `'CLOTURE'`)
* **Contribution :** `id`, `tourId`, `memberId`, `amount`, `currency` (`'MAD'`), `recordedBy`, `createdAt`
* **Payment :** `id`, `contributionId`, `method` (`'CASH'`, `'CARD'`, `'BTC'`), `status` (`'EN_ATTENTE'`, `'VALIDE'`, `'ECHOUE'`), `reference`, `amount`, `currency`, `confirmedAt`
* **ActivityLog :** `id`, `actorId`, `action`, `entityId`, `details`, `createdAt`

### B. Signatures des Services appelés par les Contrôleurs
```javascript
// services/tourService.js
getAllToursWithTotals() // -> Promise<Array<{ ...tour, totalCollected, beneficiaryName }>>
createTour({ cycleId, beneficiaryMemberId, date, amountLimit }) // -> Promise<Tour>
updateTourStatus(tourId, newStatus, actorId) // -> Émet 'TourUpdated' sur EventBus

// services/contributionService.js
recordContribution({ tourId, memberId, amount, method, actorId })
// -> Promise<{ contribution, payment, isDuplicate: boolean }>
getRecentContributions(limit = 10) // -> Promise<Array>

// patterns/strategy/PaymentStrategy.js
pay(amount, currency = 'MAD')
// -> Promise<{ status: 'VALIDE'|'EN_ATTENTE'|'ECHOUE', reference: string, confirmedAt: Date|null }>
```

### C. Format de l'événement Observer (`patterns/observer/EventBus.js`)
À émettre par `contributionService.js` **uniquement après confirmation en base MySQL** (quand `payment.status === 'VALIDE'`) :
```javascript
eventBus.emit('ContributionRecorded', {
  actorId: 2,
  contributionId: 15,
  tourId: 3,
  memberName: "Oussamat Zainoudine",
  amount: 500,
  currency: "MAD",
  method: "BTC",
  newTourTotal: 1500,
  timestamp: new Date().toISOString()
});
```

---

## 5. Workflow Git
1. Ne jamais coder directement sur `main`.
2. Récupérer la structure initiale : `git pull origin main`.
3. Créer sa branche personnelle (`git checkout -b feature/backend-patterns` pour Oussamat, `git checkout -b feature/mvc-ws-ui` pour Saad).
4. Fusionner nos branches sur `main` mercredi pour les tests de recette (scénarios T1 à T7).