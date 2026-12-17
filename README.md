# Mon forum anonyme

Forum anonyme : chacun publie des messages sous un pseudo unique, sans créer de compte.
Le projet tourne entièrement avec **Docker Compose**, en 4 conteneurs.

| Service | Rôle | Accès |
|---|---|---|
| **Thread** | Affiche les 50 derniers messages, mis à jour toutes les 5 secondes | http://localhost (port 80) |
| **Sender** | Permet d'écrire un message sous un pseudo | http://localhost:8080 |
| **API** | Crée et lit les messages, seule à parler à la base | aucun port ouvert |
| **DB** | Base PostgreSQL qui stocke pseudos et messages | aucun port ouvert |

Technologies : Node.js 26 (Express) pour les trois services, PostgreSQL 18 pour la base.

## Lancer le projet

Prérequis : Docker (avec Docker Compose) et Node.js (seulement pour les commandes `npm run`).

```bash
# 1. Créer le fichier des secrets, puis y choisir un mot de passe
cp .env.example .env

# 2. Construire et lancer les 4 conteneurs
docker compose up -d --build
```

Puis ouvrir http://localhost:8080 pour écrire, et http://localhost pour lire.

Pour tout arrêter : `docker compose down` (les messages sont conservés).

## Architecture

Le navigateur ne parle jamais directement à l'API : Thread et Sender servent de **relais**.

```
                Ordinateur (navigateur)
                  │ port 80     │ port 8080
   ┌──────────────┼─────────────┼──────────────┐  réseau « public »
   │          ┌───┴────┐   ┌────┴───┐          │
   │          │ Thread │   │ Sender │          │
   │          └───┬────┘   └────┬───┘          │
   └──────────────┼─────────────┼──────────────┘
   ┌──────────────┼─────────────┼──────────────┐  réseau « interne »
   │              └─────┬───────┘              │  (coupé d'Internet)
   │                ┌───┴───┐                  │
   │                │  API  │                  │
   │                └───┬───┘                  │
   └────────────────────┼──────────────────────┘
   ┌────────────────────┼──────────────────────┐  réseau « base »
   │                ┌───┴───┐                  │  (coupé d'Internet)
   │                │  DB   │◄── volume db-data│
   │                └───────┘                  │
   └───────────────────────────────────────────┘
```

- **public** : Thread et Sender. Seul réseau relié à l'ordinateur (ports 80 et 8080).
- **interne** (`internal: true`) : Thread, Sender et l'API. Coupé d'Internet.
- **base** (`internal: true`) : l'API et la base uniquement. Thread et Sender ne peuvent pas joindre la base.
- **Volume `db-data`** : les données de PostgreSQL survivent aux redémarrages.

## Le pseudo unique

- La première fois qu'un pseudo est utilisé, l'API le réserve et renvoie une **clé secrète** que le navigateur garde (`localStorage`). Seule l'empreinte (SHA-256) de cette clé est stockée en base.
- Ensuite, l'API exige cette clé pour publier avec ce pseudo. Un autre navigateur reçoit « Ce pseudo est déjà pris ».
- Les majuscules sont ignorées (« Léo » = « léo »). Un pseudo fait entre 3 et 20 caractères, un message entre 1 et 500.
- Limite assumée : changer de navigateur oblige à choisir un nouveau pseudo.

## Environnement de développement

`docker-compose.override.yml` est chargé automatiquement par `docker compose up`.
Il branche le code dans les conteneurs et relance chaque service avec `node --watch` :
une modification enregistrée est visible en quelques secondes, sans reconstruire l'image.

## Commandes utiles

| Commande | Effet |
|---|---|
| `npm run demo` | Vide le forum et le remplit de faux messages |
| `npm run reset` | Vide le forum |
| `docker compose logs -f api` | Suit les journaux de l'API |
| `docker compose down -v` | Arrête tout et **efface** les données (volume compris) |

## Structure

```
api/       API Express + connexion PostgreSQL (Dockerfile)
thread/    Page de lecture et son serveur relais (Dockerfile)
sender/    Page d'écriture et son serveur relais (Dockerfile)
db/        Scripts SQL de démo et de remise à zéro
docker-compose.yml            Services, réseaux et volume
docker-compose.override.yml   Ajouts pour le développement
```

## Commits

Les commits suivent la convention [Conventional Commits](https://www.conventionalcommits.org/fr/v1.0.0/),
avec [Commitizen](https://github.com/commitizen/cz-cli) :

```bash
npm install
git add .
npm run commit
```
