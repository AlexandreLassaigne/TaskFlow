# TaskFlow

Application mobile de gestion de tâches, développée avec [Expo](https://expo.dev) (React Native) et une API Node.js / Express connectée à une base MySQL.

## Structure du projet

```
TaskFlow/
├── mobile/          # Application Expo (React Native)
├── taskflow-api/    # API REST Express (port 3000)
├── schema.sql       # Création des tables
└── requetes.sql     # Requêtes SQL du TP
```

Les données de test sont dans `mobile/data.sql`.

## Prérequis

- [Node.js](https://nodejs.org) (LTS)
- Un serveur MySQL (MAMP, WAMP, XAMPP ou MySQL installé en local)
- L'application [Expo Go](https://expo.dev/go) sur votre téléphone, ou un émulateur Android / simulateur iOS
- Le téléphone et le PC doivent être connectés au **même réseau Wi-Fi**

## 1. Base de données

1. Créez une base de données MySQL (par exemple `taskflow`).
2. Importez `schema.sql` pour créer les tables.
3. Importez `mobile/data.sql` pour ajouter les données de test.

## 2. Lancer l'API

```bash
cd taskflow-api
npm install
```

Créez un fichier `.env` dans `taskflow-api/` avec vos propres identifiants MySQL :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=taskflow
PORT=3000
```

Puis démarrez le serveur :

```bash
node server.js
```

Le message `API TaskFlow démarrée` doit apparaître. Vous pouvez vérifier sur [http://localhost:3000](http://localhost:3000).

## 3. Configurer l'adresse IP de l'API ⚠️

L'application mobile appelle l'API via l'adresse IP locale de votre PC. Cette adresse n'est pas écrite dans le code : elle est lue depuis une variable d'environnement dans [mobile/src/services/api.js](mobile/src/services/api.js) :

```js
const api = axios.create({
  baseURL: `http://${process.env.EXPO_PUBLIC_API_HOST}:3000/api`,
  timeout: 8000,
});
```

Créez un fichier `.env` dans le dossier `mobile/` et indiquez-y **l'adresse IP de votre PC** :

```env
EXPO_PUBLIC_API_HOST=192.168.1.32
```

**`192.168.1.32` est un exemple : remplacez-la par l'IP de votre propre machine**, sinon l'application ne pourra pas joindre l'API.

Pour trouver votre adresse IP locale :

- **macOS** : `ipconfig getifaddr en0` (ou Réglages Système → Wi-Fi → Détails)
- **Windows** : `ipconfig` dans un terminal, puis repérez la ligne « Adresse IPv4 »
- **Linux** : `hostname -I`

À savoir :

- Le préfixe `EXPO_PUBLIC_` est obligatoire : sans lui, Expo n'injecte pas la variable et l'URL devient `http://undefined:3000/api`.
- Après chaque modification du `.env`, relancez Expo en vidant le cache : `npx expo start -c`.
- `localhost` ne fonctionne pas depuis un téléphone : pour lui, `localhost` désigne le téléphone lui-même, pas votre PC. Pour l'émulateur Android uniquement, vous pouvez utiliser `10.0.2.2`.
- Les variables `EXPO_PUBLIC_` sont visibles en clair dans l'application : n'y mettez jamais de secret.

## 4. Lancer l'application mobile

```bash
cd mobile
npm install
npx expo start
```

Ensuite :

- **Téléphone** : scannez le QR code avec Expo Go (Android) ou l'appareil photo (iOS)
- **Émulateur Android** : appuyez sur `a`
- **Simulateur iOS** : appuyez sur `i`

## Dépannage

- **`Network Error` ou délai dépassé** : vérifiez que l'API tourne, que l'IP dans `api.js` est correcte et que le téléphone est sur le même Wi-Fi que le PC.
- **Le pare-feu bloque la connexion** : autorisez Node.js sur le port 3000 (surtout sous Windows).
- **L'IP a changé** : l'adresse locale peut changer après un redémarrage ou un changement de réseau. Pensez à la vérifier à nouveau.
