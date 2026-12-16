---
name: feature
description: Développer une fonctionnalité Asa'ko de bout en bout selon le flux de l'équipe (branche depuis preprod-v2, vérifications du CI, PR vers preprod-v2)
argument-hint: <n°issue> <description-courte>
disable-model-invocation: true
---

# Nouvelle fonctionnalité Asa'ko

Arguments reçus : `$ARGUMENTS` (numéro d'issue puis description courte, par exemple `472 ajout-de-claude-code-web`).
S'ils manquent ou sont incomplets, demander le numéro d'issue et la description avant de commencer.

Rappel : aucune opération Git qui modifie le dépôt (branche, commit, push, PR…) sans l'accord explicite de l'utilisateur, étape par étape. Un accord donné à une étape ne vaut pas pour la suivante.

## 1. Comprendre la demande

- Si un numéro d'issue est donné, lire l'issue : `gh issue view <n°>`. Si `gh` échoue, demander à l'utilisateur de décrire la fonctionnalité.
- Repérer les parties concernées (back `asako-back/`, front `asako-front/`, ou les deux) en suivant l'architecture décrite dans `CLAUDE.md`.
- Si la demande est ambiguë, poser les questions maintenant, avant d'écrire du code.

## 2. Préparer la branche (avec accord)

1. Vérifier que la copie de travail est propre (`git status --short`). Sinon, montrer les fichiers modifiés et demander quoi en faire ; ne rien mettre de côté soi-même.
2. Récupérer l'état distant : `git fetch origin preprod-v2`.
3. Déterminer le préfixe de branche (`<Prénom>`) d'après les branches locales existantes de l'utilisateur (`git for-each-ref --format='%(refname:short)' refs/heads`). En cas de doute, le demander.
4. Proposer le nom `<Prénom>/feat-<n°issue>-<description>` et la commande, puis attendre l'accord avant de lancer :
   `git switch -c <Prénom>/feat-<n°issue>-<description> origin/preprod-v2`

## 3. Développer

- Backend : route dans `routes/api.php` (scopée `v1/projects/{projectId}` si c'est lié à un projet, protégée par `auth:api` explicite dans `routes/api.php` hors `v1/projects`, jamais en comptant sur `ConnectedController`), contrôleur → service → repository, validation par une `FormRequest`.
- Migration si le schéma change ; ne pas modifier une migration déjà mergée, en créer une nouvelle.
- Frontend : appels API dans le fichier de `services/` du domaine, via l'instance axios adaptée de `config/` ; imports absolus depuis `src`.
- Ajouter un test Feature dans `asako-back/tests/Feature` quand la fonctionnalité touche une route du backend.
- Ne pas reformater ni « nettoyer » des fichiers sans rapport avec la fonctionnalité.

## 4. Vérifier comme le CI

1. `make check` (Larastan, ESLint, Pint, Prettier sur les fichiers modifiés).
2. En cas d'erreurs de formatage : `make fix`, puis relancer `make check`. Corriger à la main ce qui reste.
3. Ne jamais ajouter d'erreur à `phpstan-baseline.neon` pour faire passer Larastan.
4. Si des tests ont été écrits ou touchés : `docker compose exec asako-backend php artisan test --filter=<NomDuTest>` (l'application doit tourner : `make up`).
5. Si une vérification ne peut pas être lancée, le dire clairement dans le résumé.

## 5. Commit (avec accord)

- Résumer ce qui a été fait et le résultat des vérifications.
- Proposer un message de commit court, en français, décrivant la fonctionnalité, et la liste des fichiers à inclure.
- Attendre l'accord avant `git add` / `git commit`.

## 6. Push et PR (avec accord)

- Demander avant de pousser : `git push -u origin <branche>`.
- Rédiger la description de PR en français : ce qui change, pourquoi, comment tester, référence `#<n°issue>`.
- Demander avant de créer la PR, toujours vers `preprod-v2` :
  `gh pr create --base preprod-v2 --title "<titre>" --body "<description>"`
- Ne jamais merger la PR, ni toucher à `release` : le report vers `release` est fait par l'utilisateur.
- Proposer de lancer `/code-review` avant de demander la relecture.
