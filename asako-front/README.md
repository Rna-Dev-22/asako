# Asa'ko : frontend

Interface d'Asa'ko : React 16 avec `react-scripts` 3 (Create React App) et Node 18. L'installation et les commandes courantes sont dans le [README principal](../README.md).

## Configuration

`.env` (copié depuis `.env.example`) contient une seule variable :

| Variable | Rôle |
| --- | --- |
| `REACT_APP_API_URL` | URL de l'API, `http://127.0.0.1:8225/api` en local |

Sa valeur est figée au démarrage ou au build : lancer `make restart` après un changement. En preprod et en production, elle vient des Environments GitHub.

## Organisation du code (`src/`)

| Dossier | Rôle |
| --- | --- |
| `App.jsx` | Routes principales |
| `routes/` | Pages d'un projet (`ProjectRoute.jsx`) et catalogue public |
| `pages/`, `components/` | Écrans et composants |
| `layouts/` | Mise en page d'un projet |
| `services/` | Appels à l'API, un fichier par domaine |
| `config/` | Instances axios |
| `contexts/` | État partagé (profil, projet, tâches) |

Les imports sont absolus depuis `src` : `import X from "contexts/ProfilContext.jsx"`.

## Appeler l'API

Ajouter l'appel dans le fichier de `services/` du domaine, avec l'instance axios adaptée :

| Instance (`config/`) | Utilisation |
| --- | --- |
| `axiosConfig.js` | Utilisateur connecté, token renouvelé automatiquement |
| `axiosConfigCustom.js` | Client connecté au catalogue |
| `axiosNotAuthentified.js` | Routes publiques |

## Qualité

Depuis la racine du dépôt :

```bash
make eslint         # aucun avertissement accepté, comme le CI
make eslint-fix
make prettier-fix   # fichiers modifiés seulement
```

## Dépendances

`node_modules` vit dans le conteneur. Après une modification de `package.json`, recréer l'image et son volume :

```bash
make build
docker compose up -d --renew-anon-volumes asako-frontend
```

Hors Docker, `npm install` demande `--legacy-peer-deps`, et Node 17 ou plus demande `NODE_OPTIONS=--openssl-legacy-provider`.
