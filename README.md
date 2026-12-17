# Asa'ko

Application de gestion qui aide les entreprises à suivre leurs opérations quotidiennes au même endroit. Chaque entreprise ou activité est un **projet**, avec ses membres et leurs rôles.

- **Caisse** : caisses, mouvements, types de mouvement, exports
- **Tâches** : tableau kanban, responsables, commentaires, pièces jointes
- **Fournisseurs et produits**
- **Clients et factures**
- **Formations** : promotions, apprenants, paiements
- **Rémunérations** : fixes et par points
- **Catalogue boutique** : vitrine publique et commandes des clients

## Organisation du dépôt

| Dossier | Contenu | Documentation |
| --- | --- | --- |
| `asako-back/` | API Laravel 8 (PHP 8.1), MariaDB 10.11 | [README du backend](asako-back/README.md) |
| `asako-front/` | Application React 16 (Node 18) | [README du frontend](asako-front/README.md) |
| `.github/workflows/` | CI, déploiement et Claude Code | [CI/CD](#cicd) |

Le `composer.json` de la racine n'est pas celui de l'application : le projet PHP est dans `asako-back/`.

## Prérequis

- Git, `make` et `openssl`
- Docker avec Docker Compose v2 (commande `docker compose`)

PHP, Composer et Node ne sont pas nécessaires sur la machine : tout tourne dans Docker.

## Première installation

Toutes les commandes se lancent depuis la racine du dépôt.

**1. Créer les fichiers d'environnement**

```bash
cp asako-back/.env.example asako-back/.env
cp asako-front/.env.example asako-front/.env
```

Dans `asako-back/.env`, modifier ces deux lignes pour que les mails soient écrits dans `storage/logs` au lieu d'être envoyés (sans expéditeur, l'inscription renvoie une erreur) :

```dotenv
MAIL_MAILER=log
MAIL_FROM_ADDRESS=dev@example.com
```

Les autres valeurs par défaut suffisent pour démarrer.

**2. Construire et lancer les conteneurs**

```bash
make install
```

**3. Installer les dépendances PHP et générer les clés**

```bash
docker compose exec asako-backend composer install
docker compose exec asako-backend php artisan key:generate
docker compose exec asako-backend php artisan jwt:secret
```

**4. Créer les tables et les données de référence**

```bash
docker compose exec asako-backend php artisan migrate
for seeder in RoleSeeder ProfilSeeder ProjectTypeSeeder OffersSeeder OfferDetailsSeeder; do
    docker compose exec asako-backend php artisan db:seed --class=$seeder
done
```

Ne lancer les seeders qu'une fois : ils ajoutent des lignes à chaque exécution.

**5. Autoriser Laravel à écrire ses journaux et son cache**

```bash
docker compose exec asako-backend chmod -R ugo+rwX storage bootstrap/cache
```

**6. Créer son compte**

Ouvrir <https://localhost:3225/sign>, accepter le certificat auto-signé, puis s'inscrire. Se connecter ensuite sur <https://localhost:3225/login>.

## Utilisation au quotidien

| Commande | Effet |
| --- | --- |
| `make up` / `make down` | Lancer / arrêter les conteneurs |
| `make restart` | Arrêter puis relancer |
| `make logs` | Suivre les journaux |
| `make build` | Reconstruire les images (après un changement de dépendances front) |
| `make backend-bash` / `make frontend-bash` | Ouvrir un shell dans un conteneur |

| Service | Adresse locale |
| --- | --- |
| Application | <https://localhost:3225> |
| API | <http://localhost:8225/api> ou <https://localhost:8226/api> |
| MariaDB | `localhost:2226`, base, utilisateur et mot de passe `asako` |

Après avoir récupéré du code, lancer les nouvelles migrations :

```bash
docker compose exec asako-backend php artisan migrate
```

## Qualité et tests

```bash
make check                  # vérifications de qualité du CI, à lancer avant de pousser
make fix                    # corrige automatiquement le formatage
make test                   # tests backend
make test FILTER=AuthTest   # une seule classe ou méthode de test
```

`make check` regroupe Larastan, ESLint, Pint et Prettier. Pint et Prettier ne regardent que les fichiers modifiés par rapport à `origin/preprod-v2`.

`make test` demande que les conteneurs soient lancés. Les tests utilisent la base `asako_test`, jamais la base de développement.

## Contribuer

1. Créer une branche depuis `preprod-v2`, nommée `<Prénom>/feat-<n°ticket>-<description>`, où le numéro est celui du ticket Trello.
2. Développer, puis lancer `make check` et `make test`.
3. Ouvrir une PR vers `preprod-v2`.
4. Une fois validés en preprod, les changements sont reportés sur `release`.

Avec Claude Code, `/feature <n°ticket> <description>` suit ces étapes. Les conventions de code sont dans [CLAUDE.md](CLAUDE.md).

## CI/CD

Le CI tourne sur les PR et les push vers `preprod-v2` et `release` : détection de secrets, qualité du code, tests backend et build du front. Sur un push, si tout est vert, le déploiement suit automatiquement :

| Branche | Environnement |
| --- | --- |
| `preprod-v2` | Preprod : <https://preprod-asako.rna-dev.mg> |
| `release` | Production : <https://asako.rna-dev.mg> |

Le déploiement lance aussi les migrations sur le serveur.

## Problèmes fréquents

| Symptôme | Solution |
| --- | --- |
| `vendor/autoload.php` introuvable | Lancer `composer install` dans le conteneur (étape 3) |
| `Permission denied` dans `storage/` | Relancer la commande de l'étape 5 |
| `Connection refused` pendant `migrate` | MariaDB démarre encore : attendre quelques secondes et réessayer |
| « Image frontend obsolète » | Lancer `make build` |
| Changement de `asako-front/.env` ignoré | Lancer `make restart` : la valeur est lue au démarrage |
