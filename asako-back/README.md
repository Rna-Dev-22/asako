# Asa'ko : backend

API REST d'Asa'ko : Laravel 8, PHP 8.1 et MariaDB 10.11. L'installation et les commandes courantes sont dans le [README principal](../README.md).

## Organisation du code

Une requête traverse ces couches :

`routes/api.php` → contrôleur → service → repository → modèle Eloquent

| Dossier | Rôle |
| --- | --- |
| `app/Http/Controllers` | Reçoit la requête et renvoie du JSON |
| `app/Http/Requests` | Valide les données (`FormRequest`) |
| `app/Http/Middleware` | Authentification et accès aux projets |
| `app/Services` | Logique métier |
| `app/Repositories` | Requêtes en base |
| `app/Exports`, `app/Mail` | Exports Excel et mails |
| `database/migrations`, `database/seeders` | Schéma et données de référence |
| `tests/Feature` | Tests des routes de l'API |

## Authentification

| Qui | Méthode | Routes |
| --- | --- | --- |
| Utilisateurs de l'application | JWT (`auth:api`) | `v1/auth/*` |
| Clients du catalogue boutique | Token maison (`auth.custom`) | `auth-custom/*` |

Les routes `v1/projects/...` passent automatiquement par `EnsureProjectAccess`, qui exige une connexion et l'appartenance au projet.

**Hors de `v1/projects`, rien n'est protégé par défaut.** Ajouter `auth:api` explicitement dans `routes/api.php`, sans compter sur `ConnectedController`, et vérifier que le catalogue public n'utilise pas la route.

## Base de données

Les commandes Artisan se lancent dans le conteneur (`make backend-bash`) :

```bash
php artisan make:migration add_champ_to_table
php artisan migrate
php artisan migrate:rollback
```

Ne pas modifier une migration déjà mergée : en créer une nouvelle. La liste des seeders est dans [migration.md](../migration.md).

## Tests et qualité

Depuis la racine du dépôt :

```bash
make test FILTER=CashMovementTest
make larastan
make pint-fix
```

- Les tests utilisent `DatabaseTransactions`, pas `RefreshDatabase`.
- Le trait `tests/Concerns/CreatesProjectData.php` crée utilisateurs, projets et caisses de test.
- Ne pas ajouter d'erreur à `phpstan-baseline.neon` pour faire passer le CI.
