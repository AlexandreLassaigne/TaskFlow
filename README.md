# TaskFlow

## Présentation

TaskFlow est une application mobile de gestion de tâches personnelles. Chaque utilisateur crée un compte, se connecte, puis gère **ses propres tâches** : ajout, consultation, passage à « terminée », suppression, lieu sur une carte, photo et rappel avant l'échéance. Les modifications apparaissent en temps réel sur ses autres appareils connectés.

**Technologies**

| Côté | Technologies |
|---|---|
| Application mobile | Expo SDK 58 (React Native), Expo Router, React Navigation, axios, expo-secure-store, expo-location, expo-image-picker, expo-notifications, expo-sensors |
| API | Node.js, Express 5, mysql2, bcrypt, jsonwebtoken, multer, ws (WebSocket) |
| Base de données | MySQL |

## Installation

### Prérequis

- [Node.js](https://nodejs.org) (LTS)
- Un serveur MySQL (MAMP, WAMP, XAMPP ou MySQL installé en local)
- L'application [Expo Go](https://expo.dev/go) sur le téléphone, ou un émulateur Android / simulateur iOS
- Le téléphone et le PC connectés au **même réseau Wi-Fi**

### 1. Base de données

1. Créer une base MySQL, par exemple `taskflow`.
2. Importer `schema.sql` pour créer les tables.
3. Importer `mobile/data.sql` pour ajouter les données de test. Les mots de passe y sont déjà hachés avec bcrypt.

> **Base déjà existante** (créée avant le TP6) : exécuter les deux `UPDATE utilisateurs` de `requetes.sql` pour remplacer les anciens mots de passe en clair par leur hash. La dernière requête du fichier doit ensuite renvoyer **0 ligne**.

**Comptes de démonstration**

| Email | Mot de passe |
|---|---|
| `jonh.doe@example.com` | `Jonh2024!` |
| `jeannedoe@mail.com` | `Jeanne2024!` |

### 2. API

```bash
cd taskflow-api
npm install
```

Copier `.env.exemple` en `.env` et le compléter :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=taskflow
DB_PORT=3306
PORT=3000
JWT_SECRET=une_longue_chaine_aleatoire
```

`JWT_SECRET` signe les tokens de connexion. Il doit être long, aléatoire et ne jamais être commité. Pour en générer un :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Démarrer le serveur :

```bash
npm run dev      # avec nodemon
# ou
node server.js
```

Le message `API TaskFlow démarrée` doit apparaître. Pour vérifier, ouvrir [http://localhost:3000](http://localhost:3000).

### 3. Application mobile

Créer un fichier `.env` dans `mobile/` avec **l'adresse IP locale du PC** qui fait tourner l'API :

```env
EXPO_PUBLIC_API_HOST=192.168.1.32
```

> `192.168.1.32` est un exemple : la remplacer par l'IP de votre machine, sinon l'application ne joindra pas l'API.

```bash
cd mobile
npm install
npx expo start
```

- **Téléphone** : scanner le QR code avec Expo Go (Android) ou l'appareil photo (iOS)
- **Émulateur Android** : appuyer sur `a`
- **Simulateur iOS** : appuyer sur `i`

## Architecture

```
┌─────────────────────┐   HTTP + Authorization: Bearer <JWT>   ┌──────────────────┐        ┌─────────┐
│  Application Expo   │ ─────────────────────────────────────▶ │   API Express    │ ─────▶ │  MySQL  │
│  (token dans        │ ◀───────────────────────────────────── │   (port 3000)    │ ◀───── │         │
│   SecureStore)      │   WebSocket ws://…:3000?token=<JWT>    │                  │        │         │
└─────────────────────┘ ◀════════════════════════════════════  └──────────────────┘        └─────────┘
```

```
TaskFlow/
├── mobile/                     # Application Expo
│   └── src/
│       ├── app/_layout.tsx     # Racine : Connexion ou application selon le token
│       ├── context/            # AuthContext (token, signIn, signOut)
│       ├── navigation/         # AuthNavigator (Connexion / Inscription)
│       ├── screen/             # Écrans Accueil, Ajouter, Détail, Profil, Connexion, Inscription
│       ├── components/         # TaskCard, ErrorBoundary, onglets
│       ├── hooks/              # useRealTime, useSecousse, useOpenNotification
│       └── services/api.js     # axios + intercepteurs (ajout du token, gestion du 401)
├── taskflow-api/               # API REST
│   ├── routes/auth.js          # Inscription / connexion
│   ├── routes/tasks.js         # CRUD des tâches (protégé)
│   ├── middlewares/auth.js     # verifyToken
│   ├── models/                 # task.model.js, user.model.js (requêtes SQL)
│   └── realTime.js             # WebSocket (broadcast), filtré par utilisateur
├── schema.sql                  # Création des tables
└── requetes.sql                # Requêtes SQL des TP
```

**Convention de nommage** : le code (variables, fonctions, composants) est en anglais. Les tables et colonnes MySQL, les champs JSON échangés avec l'API (`titre`, `terminee`, `mot_de_passe`…), les routes (`/api/taches`, `/api/connexion`) et les textes affichés restent en français.

### Endpoints

| Méthode | Route | Protégée | Rôle |
|---|---|---|---|
| POST | `/api/inscription` | non | Créer un compte (`nom`, `email`, `mot_de_passe` ≥ 8 caractères). Réponses : 201, 400 ou 409 si l'email existe déjà |
| POST | `/api/connexion` | non | Renvoie `{ token, utilisateur }`, ou 401 « Identifiants invalides » |
| GET | `/api/taches` | oui | Tâches de l'utilisateur connecté |
| GET | `/api/taches/:id` | oui | Une tâche (404 si elle appartient à un autre utilisateur) |
| POST | `/api/taches` | oui | Créer une tâche. L'utilisateur est déduit du token |
| PUT | `/api/taches/:id` | oui | Modifier une tâche |
| DELETE | `/api/taches/:id` | oui | Supprimer une tâche |
| POST | `/api/taches/:id/photo` | oui | Envoyer une photo (5 Mo max) |

Une route protégée appelée sans token, ou avec un token invalide ou expiré, renvoie **401**.

### Sécurité

- Les mots de passe sont hachés avec **bcrypt** (coût 10) et ne sont jamais renvoyés par l'API.
- Le token **JWT** contient `{ id, email }`, est signé avec `JWT_SECRET` et expire après 7 jours.
- Toutes les requêtes SQL sur les tâches sont filtrées par `utilisateur_id = req.userId`, l'identifiant que le middleware `verifyToken` lit dans le token.
- Côté mobile, le token est stocké dans **expo-secure-store**, le stockage chiffré du système, et non dans AsyncStorage.
- Si l'API renvoie 401 pendant l'utilisation, l'intercepteur axios supprime le token et ramène l'utilisateur à l'écran de connexion avec le message « Votre session a expiré ».

## Fonctionnalités

- **Authentification**
  - Inscription : mot de passe de 8 caractères minimum, avec un message sous le champ.
  - Connexion et déconnexion depuis l'écran Profil, avec confirmation.
  - Connexion conservée au redémarrage de l'application.
- **Tâches**
  - Liste avec tirage pour rafraîchir et message quand la liste est vide.
  - Ajout, passage à « terminée », et suppression avec confirmation.
- **Détail** : carte avec le lieu de la tâche, distance depuis la position actuelle, ajout d'une photo (appareil photo ou galerie).
- **Rappels** : notification locale une heure avant l'échéance.
- **Temps réel** : les créations, modifications et suppressions apparaissent sans recharger, uniquement pour l'utilisateur concerné.
- **Secousse** : secouer le téléphone rafraîchit la liste.
- **Robustesse**
  - États chargement, erreur (avec un bouton « Réessayer ») et succès sur chaque écran.
  - Un ErrorBoundary autour de la navigation évite l'écran blanc en cas de plantage.

## Limites et pistes d'amélioration

- **HTTPS** : en local, l'API tourne en HTTP. En production, elle doit passer en HTTPS, sinon le token circule en clair.
- **Refresh token** : le token expire au bout de 7 jours et l'utilisateur doit se reconnecter. Un refresh token éviterait cette reconnexion.
- **Catégories** : la catégorie est fixe à la création. Il manque un choix de catégorie et un écran pour les gérer.
- **Partage de tâches** : il n'est pas possible de partager une tâche entre plusieurs utilisateurs, ce qui demanderait une table de liaison n-n.
- **Mode hors-ligne** : sans réseau, la liste ne se charge pas. Un cache local avec synchronisation améliorerait l'usage.
- **Tests** : il n'y a pas de tests automatisés (Jest pour l'API, React Native Testing Library pour les écrans).
- **Compte** : il manque la modification du profil, la réinitialisation du mot de passe et la limitation des tentatives de connexion.
