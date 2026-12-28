---
name: audit-security
description: Auditer un domaine d'Asa'ko (caisse, formations, rémunérations…) et lister les bugs et failles de sécurité constatés, sans modifier le code
argument-hint: <domaine>
disable-model-invocation: true
disallowed-tools: Edit, Write, NotebookEdit
---

# Audit de sécurité d'un domaine

Domaine demandé : `$ARGUMENTS`

S'il manque, lire `asako-back/routes/api.php`, proposer la liste des domaines et demander lequel auditer. Un seul domaine par audit : si la demande couvre tout le projet, demander par lequel commencer.

## Règle absolue : lecture seule

- Ne créer, modifier ni supprimer aucun fichier du projet, y compris par le shell (`sed -i`, redirections, `make fix`…). Pas de test écrit, pas de correctif appliqué.
- Aucune opération Git qui modifie le dépôt.
- Aucune requête vers l'application (locale, preprod ou production) et aucune commande sur la base de données : l'audit se fait en lisant le code.
- Ne jamais recopier la valeur d'un secret trouvé (clé, mot de passe, token) : donner seulement le fichier et la ligne.

## 1. Délimiter le domaine

Relever dans `asako-back/routes/api.php` **toutes** les routes du domaine. Elles sont souvent dispersées dans plusieurs groupes, avec ou sans préfixe `v1` : chercher par contrôleur, pas seulement par préfixe. Repérer ensuite les services, repositories, modèles, `FormRequest`, exports et mails liés, ainsi que les écrans et le fichier de `asako-front/src/services/` correspondants.

## 2. Suivre chaque route

Pour chaque route, lire le code réel : middleware → contrôleur → `FormRequest` → service → repository → modèle. Les commentaires et `CLAUDE.md` peuvent être en retard sur le code : en cas d'écart, c'est le code qui compte.

### Contrôle d'accès (priorité)

- **Connexion** : la route est-elle protégée par `auth:api`, `auth.custom` ou `EnsureProjectAccess` (automatique sous `v1/projects`) ? Étendre `ConnectedController` ne protège rien si le constructeur est redéfini sans `parent::__construct()`.
- **Accès entre projets** : `EnsureProjectAccess` vérifie que l'utilisateur est membre du projet de l'URL, pas que la ressource visée appartient à ce projet. Un `find($id)` sans filtre sur le projet est suspect. Vérifier aussi les identifiants reçus dans le corps de la requête (`project_id`, `user_id`, `cash_register_id`…).
- **Hors `v1/projects`** : l'appartenance au projet de la ressource est-elle vérifiée (contrôleur ou middleware dédié, comme `EnsureTrainingAccess`) ?
- **Rôles et profils** : un simple membre peut-il faire une action réservée (gérer les membres, modifier un salaire, supprimer un mouvement, changer son propre rôle) ? Une restriction présente seulement dans le front ne protège pas.
- **Clients du catalogue** : un `UserCustom` peut-il lire ou modifier les données d'un autre client, ou atteindre une action d'administration ?

### Données

- Validation absente ou incomplète, `$request->all()` passé à un modèle, champs sensibles dans `$fillable`.
- Injection SQL : `DB::raw`, `whereRaw`, `selectRaw` ou `orderBy` avec une valeur venant de l'utilisateur et non liée par `?`.
- Fuites : modèle renvoyé en entier (mot de passe, token, e-mail, salaire), message d'exception renvoyé au client, données personnelles dans les logs.
- Fichiers : type et taille à l'upload, chemin contrôlé par l'utilisateur au téléchargement.
- XSS côté front : `dangerouslySetInnerHTML` avec un contenu saisi par un utilisateur et non assaini.
- Authentification, si elle fait partie du domaine : limitation des tentatives (login, codes, OTP), expiration et stockage des tokens, réponses révélant l'existence d'un compte.

### Bugs

- Montants : arrondis, valeurs négatives ou nulles, totaux incohérents après une modification ou une suppression.
- Écritures multiples sans `DB::transaction`, doubles paiements, accès concurrents.
- Valeur `null` non gérée, éléments supprimés (soft delete) encore comptés, pagination ou filtres faux.
- Erreur renvoyée avec un statut 200, exception avalée.
- Routes masquées par une route précédente (`/{id}` déclarée avant `/active`), routes en double.
- Écarts entre ce que le front envoie ou attend et ce que l'API fait.

## 3. Vérifier avant de lister

Pour chaque problème, chercher activement ce qui le contredit : middleware du groupe, contrôle dans le service ou le repository, scope global du modèle, contrainte en base, test existant dans `asako-back/tests/Feature`.

- **Confirmé** : tout le chemin a été lu et le scénario fonctionne d'après le code.
- **À vérifier** : dépend d'un élément non visible dans le code (configuration du serveur, données, règle métier). Dire lequel.

Écarter ce qui n'a pas de scénario concret. Les routes de lecture du catalogue public sont volontairement ouvertes : ne pas signaler l'absence de connexion, seulement les données sensibles exposées ou les écritures possibles. Avant de déclarer une route publique « anormale », regarder si le front l'appelle via `axiosNotAuthentified` ou `productService`.

## 4. Rapport

Répondre en français, directement dans la conversation, sans créer de fichier. Commencer par une phrase de bilan : nombre de problèmes par gravité et le plus urgent.

Puis la liste, du plus grave au moins grave, failles et bugs ensemble :

> **1. [Critique] Titre court** (Faille, Confirmé)
> - **Où** : `chemin/fichier.php:ligne`, et la route (`PUT /api/...`)
> - **Problème** : ce que fait le code
> - **Scénario** : qui fait quoi, et ce qu'il obtient
> - **Piste** : la correction en une phrase, sans l'appliquer

Gravités :

- **Critique** : exploitable sans connexion, avec accès à des données sensibles ou modification de données.
- **Élevée** : un utilisateur connecté accède aux données d'un autre projet ou dépasse ses droits ; montants faussés.
- **Moyenne** : fuite limitée, ou bug visible dans un cas courant.
- **Faible** : impact réduit ou conditions rares.

Une même cause sur plusieurs routes donne un seul problème, avec la liste des routes touchées.

Terminer par la **couverture** : ce qui a été lu, et ce qui ne l'a pas été ou n'a pas pu être vérifié. S'il n'y a aucun problème, le dire simplement, sans remplir la liste.

S'arrêter là : ne corriger que si l'utilisateur le demande ensuite.
