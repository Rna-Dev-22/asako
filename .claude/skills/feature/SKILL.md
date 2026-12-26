---
name: feature
description: Développer une fonctionnalité Asa'ko de bout en bout selon le flux de l'équipe (branche depuis preprod-v2, vérifications du CI, PR vers preprod-v2)
argument-hint: <n°ticket-trello> <description-courte>
disable-model-invocation: true
---

# Nouvelle fonctionnalité Asa'ko

Arguments reçus : `$ARGUMENTS` (numéro du ticket Trello puis description courte, par exemple `472 ajout-de-claude-code-web`).
S'ils manquent ou sont incomplets, demander le numéro du ticket Trello et la description avant de commencer.

Rappel : aucune opération Git qui modifie le dépôt (branche, commit, push, PR…) sans l'accord explicite de l'utilisateur, étape par étape. Un accord donné à une étape ne vaut pas pour la suivante.

## 1. Comprendre la demande

- Le numéro est celui du ticket Trello, pas d'une issue ou d'une PR GitHub : ne pas le chercher avec `gh`. Si la description courte ne suffit pas, demander à l'utilisateur le contenu du ticket.
- Repérer les parties concernées (back `asako-back/`, front `asako-front/`, ou les deux) en suivant l'architecture décrite dans `CLAUDE.md`.
- Si la demande est ambiguë, poser les questions maintenant, avant d'écrire du code.

## 2. Préparer la branche (avec accord)

1. Vérifier que la copie de travail est propre (`git status --short`). Sinon, montrer les fichiers modifiés et demander quoi en faire ; ne rien mettre de côté soi-même.
2. Récupérer l'état distant : `git fetch origin preprod-v2`.
3. Déterminer le préfixe de branche (`<Prénom>`) d'après les branches locales existantes de l'utilisateur (`git for-each-ref --format='%(refname:short)' refs/heads`). En cas de doute, le demander.
4. Proposer le nom `<Prénom>/feat-<n°ticket>-<description>` et la commande, puis attendre l'accord avant de lancer :
   `git switch -c <Prénom>/feat-<n°ticket>-<description> origin/preprod-v2`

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
- Rédiger la description de PR en français : ce qui change, pourquoi, comment tester, référence « Ticket Trello <n°ticket> » (sans `#`, que GitHub transformerait en lien vers une issue ou une PR sans rapport).
- Demander avant de créer la PR, toujours vers `preprod-v2` :
  `gh pr create --base preprod-v2 --title "<titre>" --body "<description>"`
- Ne jamais merger la PR, ni toucher à `release` : le report vers `release` est fait par l'utilisateur.
- Proposer de lancer `/code-review` avant de demander la relecture.
