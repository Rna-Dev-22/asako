# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Asa'ko est une application de gestion (caisse, tâches/kanban, fournisseurs, clients, formations/promotions, rémunérations, catalogue boutique). Le code, les commentaires, les commits et le CI sont en français.

## Règles de travail

Ne jamais exécuter d'opération Git qui modifie le dépôt ou l'historique sans l'autorisation explicite de l'utilisateur. Cela couvre notamment `commit`, la création ou le changement de branche (`branch`, `checkout -b`, `switch`), `push`, `merge`, `rebase`, `reset`, `stash`, `tag`, ainsi que la création ou la modification de PR. Les commandes en lecture seule (`status`, `log`, `diff`, `show`…) restent libres. Une autorisation vaut pour l'action demandée, pas pour les suivantes.

## Structure

Monorepo avec deux applications indépendantes, orchestrées par `docker-compose.yml` à la racine :

- `asako-back/` : API Laravel 8 (PHP ≥ 8.0, CI en 8.1), MariaDB 10.11
- `asako-front/` : SPA React 16 sous `react-scripts` 3.1.1 (CRA), Node 18

Le `composer.json` à la racine n'est pas l'application : le vrai projet PHP est dans `asako-back/`.

## Commandes

Tout passe par le `Makefile` à la racine, qui exécute les outils dans des conteneurs Docker jetables (pas besoin que l'appli tourne, ni de PHP/Node en local : le PHP 8.4 local est trop récent pour Larastan).

```bash
make install        # certs HTTPS auto-signés + build + up
make up / down / logs / restart
make backend-bash   # shell dans asako-backend ; frontend-bash ; db-bash

make check          # tout ce que vérifie le CI : larastan + eslint + pint + prettier (à lancer avant de pousser)
make fix            # pint-fix + prettier-fix + eslint-fix
make larastan       # PHPStan niveau 5 (asako-back/phpstan.neon)
make eslint         # --max-warnings=0, comme le CI
make pint           # Pint (preset laravel), seulement les fichiers PHP modifiés
make prettier       # Prettier, seulement les fichiers de asako-front/src modifiés
```

`pint`/`prettier` ne regardent que les fichiers modifiés depuis le merge-base avec `origin/preprod-v2` (le code existant n'est pas encore formaté) ; autre base : `make pint PINT_BASE=origin/release`. Ne pas reformater des fichiers non touchés.

Si `make eslint`/`make prettier` signale « Image frontend obsolète », relancer `make build`.

Ports en local : back `8225` (HTTP) / `8226` (HTTPS), front `3225`, MariaDB `2226`. Le front lit l'URL d'API dans `asako-front/.env` (`REACT_APP_API_URL`, voir `.env.example`).

### Tests

```bash
make test                    # crée/migre la base asako_test si besoin, puis lance tous les tests
make test FILTER=AuthTest    # une classe ou une méthode de test
```

Les tests tournent sur la base séparée `asako_test`, jamais sur la base de dev `asako` : `phpunit.xml` fixe `DB_DATABASE=asako_test` (sans écraser une valeur déjà définie, comme dans le CI) et `tests/TestCase.php` fait échouer les tests en local si une autre base est utilisée. Chaque test utilise `DatabaseTransactions` (rollback à la fin) ; ne pas utiliser `RefreshDatabase`. Dans le CI, les tests tournent sur une base MariaDB jetable.

Pour les données de test, utiliser le trait `tests/Concerns/CreatesProjectData.php` : `createUser()` (via `UserFactory`, mot de passe `password`, rôle `admin`), `createProject()` (le propriétaire en devient membre), `addMember()`, caisse, types et mouvements, et `actingAsJwt($user)` pour envoyer un token JWT. Exemples dans `tests/Feature/` (`AuthTest`, `ProjectAccessTest`, `CashMovementTest`). Dans un même test, l'application est partagée entre les requêtes : après un refresh ou un logout JWT, réinitialiser `tymon.jwt` et les guards (voir `AuthTest::forgetJwtState`).

Côté front, `npm test` existe (CRA/Jest) mais n'est pas utilisé en CI.

### Base de données

Après `php artisan migrate`, les seeders à lancer sont listés dans `migration.md` (UserSeeder, RoleSeeder, ProfilSeeder, ProjectTypeSeeder, OffersSeeder, OfferDetailsSeeder).

## CI/CD (`.github/workflows/`)

`ci.yml` tourne sur PR et push vers `preprod-v2` et `release` : gitleaks (nouveaux commits seulement), qualité (Larastan, Pint, ESLint, Prettier), tests backend avec migrations, build front. Sur push, si tout est vert, `cd.yml` déploie par SSH sur un hébergement mutualisé : `preprod-v2` → preprod, `release` → production. `REACT_APP_API_URL` est figée au build et vient des Environments GitHub.

- Larastan : les erreurs existantes sont dans `asako-back/phpstan-baseline.neon` ; seules les nouvelles font échouer le CI. Ne pas ajouter d'erreurs à la baseline pour faire passer le CI.
- ESLint : le front est à 0 avertissement, tout nouvel avertissement casse le CI.
- Le front a besoin de `NODE_OPTIONS=--openssl-legacy-provider` (react-scripts 3 sur Node ≥ 17) et de `npm install --legacy-peer-deps`.
- ESLint utilise le parseur `babel-eslint-patched` (alias npm de `babel-eslint@10.1.0`, voir `.eslintrc.json`) ; le build CI met `EXTEND_ESLINT=true` pour qu'il soit pris en compte.

Flux Git : une fonctionnalité se fait sur une branche créée depuis `preprod-v2`, nommée `<Prénom>/feat-<n°issue>-<description>`, et la PR vise `preprod-v2`. La base de comparaison est donc `origin/preprod-v2`, et non `main` (branche par défaut de GitHub) : une revue de code (`/code-review`), un diff ou un résumé des changements d'une branche se font par rapport à `origin/preprod-v2`, sauf si une autre base est demandée. Une fois les PR validées et mergées sur `preprod-v2` (déployée en preprod), les changements sont reportés sur `release`, ce qui déclenche le déploiement en production.

## Architecture backend (`asako-back/app`)

Couches : `routes/api.php` → Controller → Service (`app/Services`) → Repository (`app/Repositories`) → Model Eloquent. Les contrôleurs injectent un service par le constructeur, valident via une `FormRequest` (`app/Http/Requests`) avec `$request->validated()`, et renvoient du `JsonResponse` (les exceptions sont attrapées et renvoyées en 500 avec le message). Peu d'API Resources (`app/Http/Resources`) : la plupart des réponses renvoient directement les modèles.

Authentification des routes :

- Toutes les routes `api/v1/projects/...` passent par le middleware `EnsureProjectAccess` (groupe `api` de `Http/Kernel.php`) : connexion JWT obligatoire, et appartenance au projet (ligne non supprimée dans `project_user_roles`) quand l'URL contient `{projectId}`, `{project}` ou `{id}` juste après `v1/projects`. Une nouvelle route sous `v1/projects` est donc protégée automatiquement.
- Ailleurs, ne pas compter sur `ConnectedController` : la plupart des contrôleurs qui l'étendent redéfinissent leur constructeur sans appeler `parent::__construct()` et perdent ainsi `auth:api`. Beaucoup de routes hors `v1/projects` (fournisseurs, produits, rémunérations, formations…) ne demandent aucune connexion. Pour protéger une route, mettre `auth:api` explicitement dans `routes/api.php`, en vérifiant que le catalogue public n'en dépend pas (le front l'appelle via `axiosNotAuthentified` ou `productService` sans être connecté).

Presque tout est scopé par projet : les routes sont sous `v1/projects/{projectId}/...` (ou `{project}` pour le route-model binding selon les groupes). Les membres d'un projet ont des rôles/profils via `ProjectUserRole` / `ProjectUserProfil`.

Deux systèmes d'authentification coexistent :
- **Utilisateurs de l'appli** : JWT (`tymon/jwt-auth`), guard `auth:api`, routes `v1/auth/*` (login, refresh…).
- **Clients du catalogue boutique** (`UserCustom`) : token maison vérifié par le middleware `auth.custom` (`CustomAuthMiddleware`), routes `auth-custom/*` et le groupe `auth.custom` de `api.php`.

Autres briques : exports Excel (`maatwebsite/excel`, `app/Exports`), PDF (`dompdf`), notifications push FCM, mails (`app/Mail`), Sentry, Swagger (`l5-swagger`).

## Architecture frontend (`asako-front/src`)

- Imports absolus depuis `src` (`jsconfig.json` `baseUrl: src`) : `import X from "contexts/ProfilContext.jsx"`.
- `App.jsx` : routes publiques (login, inscription, mot de passe), `/projects/choose`, puis `/projects/:projectId` → `routes/ProjectRoute.jsx` qui porte toutes les pages d'un projet dans `layouts/ProjectLayout.jsx`. Le catalogue boutique public est sous `/catalogue` et `/catalogue-profil` (`routes/Catalogue*.jsx`).
- Appels API : un fichier par domaine dans `services/` ; instances axios dans `config/` :
  - `axiosConfig.js` : token JWT dans `localStorage.asakoTokenId`, refresh automatique sur 401 (file d'attente des requêtes), redirection `/login` si échec.
  - `axiosConfigCustom.js` : clients du catalogue, token `localStorage.asakoCustomTokenId`.
  - `axiosNotAuthentified.js` : routes publiques.
- Notifications utilisateur via `react-toastify`. État partagé via les contextes de `contexts/` (profil, lookup projet, tâches).
- Prettier : 4 espaces, `printWidth` 120, guillemets doubles, trailing commas.
