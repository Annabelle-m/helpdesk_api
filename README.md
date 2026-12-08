# Helpdesk

Application de gestion de tickets de support : une **API REST** (Node.js, Express, TypeScript, PostgreSQL) et son **interface web** (React, Vite).
L'API suit une **Clean Architecture** ; les droits reposent sur un **bitmask de permissions** ; les effets de bord (mails, audit, révocation de sessions) passent par des **événements**.

- [Démarrage rapide](#démarrage-rapide)
- [Comptes de démonstration](#comptes-de-démonstration)
- [Configuration](#configuration)
- [Scripts](#scripts)
- [Mailpit : tester les mails en local](#mailpit--tester-les-mails-en-local)
- [Fonctionnalités](#fonctionnalités)
- [Architecture](#architecture)
- [Authentification et sécurité](#authentification-et-sécurité)
- [Permissions (bitmask)](#permissions-bitmask)
- [Événements](#événements)
- [Mails envoyés](#mails-envoyés)
- [Référence de l'API](#référence-de-lapi)
- [Gestion des erreurs](#gestion-des-erreurs)
- [Logs et audit](#logs-et-audit)
- [Tests](#tests)
- [Interface web](#interface-web)

---

## Démarrage rapide

**Prérequis** : Node.js 20+, PostgreSQL, [Mailpit](https://mailpit.axllent.org) (facultatif mais conseillé).

```bash
# 1. Dépendances (le front a son propre package.json)
npm install --legacy-peer-deps
npm --prefix web install

# 2. Configuration
cp .env.example .env        # puis renseigner DB_*, JWT_*_SECRET (voir plus bas)

# 3. Base de données : créer la base, puis laisser TypeORM créer les tables (dev uniquement)
createdb helpdesk           # nom à adapter selon DB_NAME
#   → mettre DB_SYNCHRONIZE=true dans .env pour le premier démarrage

# 4. Comptes de démonstration
npm run seed:demo

# 5. Mails en local
brew install mailpit && mailpit     # dans un terminal dédié

# 6. Lancer l'API et le front (deux terminaux)
npm run dev                  # API  → http://localhost:4000
npm --prefix web run dev     # Web  → http://localhost:5173
```

| Service | URL |
|---|---|
| Interface web | http://localhost:5173 |
| API | http://localhost:4000/api |
| Documentation Swagger | http://localhost:4000/api/docs |
| Spécification OpenAPI (JSON) | http://localhost:4000/api/openapi.json |
| Santé | http://localhost:4000/health |
| Boîte mail Mailpit | http://localhost:8025 |

> `--legacy-peer-deps` est nécessaire à l'installation à cause d'un conflit de versions entre `vitest` et `@types/node`.
> Le serveur Vite redirige `/api` vers `localhost:4000` (voir `web/vite.config.ts`) : pas de CORS à configurer en dev.

## Comptes de démonstration

Les identifiants de démo se définissent dans `.env` (jamais dans le code ni dans ce README) :

```dotenv
DEMO_ADMIN_EMAIL=…        # compte ADMIN (toutes les permissions)
DEMO_ADMIN_PASSWORD=…
DEMO_USER_EMAIL=…         # compte USER (créer des tickets)
DEMO_USER_PASSWORD=…
```

`npm run seed:demo` crée ces deux comptes (actifs) s'ils n'existent pas. Le script est idempotent, **ne modifie jamais** un compte existant,
ignore une paire email/mot de passe absente ou invalide (règle de mot de passe ci-dessous) et refuse de s'exécuter si `NODE_ENV=production`.
Pour créer un vrai administrateur : `ADMIN_EMAIL=… ADMIN_PASSWORD=… npm run seed:admin`.

**Scénario de test conseillé**
1. Connectez-vous avec le compte utilisateur de démo, créez un ticket → l'admin reçoit un mail (Mailpit).
2. Connectez-vous avec le compte admin de démo, assignez le ticket, changez son statut → l'utilisateur reçoit un mail à chaque étape.
3. Créez un compte via « Créer un compte » : mail « demande bien reçue » pour le demandeur, mail « compte à activer » pour l'admin. Activez-le dans *Utilisateurs* → mail « compte activé ».
4. Sur la page de connexion, « Mot de passe oublié ? » → lien dans Mailpit → nouveau mot de passe.

## Configuration

Variables d'environnement (`.env`, modèle dans `.env.example`) ; validées au démarrage par Zod (`src/main/config/env.ts`) : une valeur invalide empêche le démarrage avec un message explicite.

| Variable | Défaut | Rôle |
|---|---|---|
| `NODE_ENV` | `development` | `development` / `test` / `production` |
| `PORT` | `4000` | Port de l'API |
| `LOG_LEVEL` | `info` (`silent` en test) | Niveau de logs pino |
| `DB_HOST` `DB_PORT` | `localhost` `5432` | PostgreSQL |
| `DB_USER` `DB_PASSWORD` `DB_NAME` | — | Identifiants (`DB_USER` et `DB_NAME` obligatoires) |
| `DB_SSL` | `false` | TLS vers la base |
| `DB_SYNCHRONIZE` | `false` | Crée/met à jour les tables automatiquement. **Dev uniquement** : refusé en production (le projet n'a pas de migrations) |
| `JWT_ACCESS_SECRET` `JWT_REFRESH_SECRET` | — | ≥ 32 caractères, **différents** l'un de l'autre |
| `JWT_ACCESS_EXPIRES_IN` | `15m` | Durée de l'access token (`s`, `m`, `h`, `d`) |
| `JWT_REFRESH_EXPIRES_IN` | `7d` | Durée du refresh token |
| `PASSWORD_RESET_EXPIRES_IN` | `1h` | Validité du lien « mot de passe oublié » |
| `APP_URL` | `http://localhost:5173` | URL du front, utilisée dans les liens des mails |
| `SMTP_HOST` `SMTP_PORT` | `localhost` `1025` | Serveur SMTP (Mailpit en local) |
| `SMTP_SECURE` | `false` | TLS direct (port 465) |
| `SMTP_USER` `SMTP_PASSWORD` | — | Authentification SMTP (facultative) |
| `MAIL_FROM` | `Helpdesk <no-reply@helpdesk.local>` | Expéditeur |

Générer un secret : `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

En **production** : renseigner `SMTP_HOST`, `APP_URL` et `DB_PASSWORD` (obligatoires), garder `DB_SYNCHRONIZE=false`, puis `npm run build && npm start`.

## Scripts

| Commande | Effet |
|---|---|
| `npm run dev` | API en mode watch (`tsx watch`) |
| `npm run build` / `npm start` | Compile vers `dist/` / lance la version compilée |
| `npm test` | Tests unitaires (vitest) |
| `npm run typecheck` | Vérification TypeScript sans émission |
| `npm run seed:demo` | Crée les comptes de démo (dev) |
| `npm run seed:admin` | Crée un administrateur (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `ADMIN_NAME` facultatif) |
| `npm --prefix web run dev` | Front en développement |
| `npm --prefix web run build` | Build de production du front (`web/dist`) |

## Mailpit : tester les mails en local

[Mailpit](https://mailpit.axllent.org) est un faux serveur SMTP : il **capture** tous les mails envoyés par l'API sans rien envoyer pour de vrai.

```bash
brew install mailpit
mailpit            # SMTP sur localhost:1025, interface web sur http://localhost:8025
```

La configuration par défaut de l'API (`SMTP_HOST=localhost`, `SMTP_PORT=1025`, sans authentification) fonctionne directement.
Ouvrez http://localhost:8025 pour lire les mails (rendu HTML, version texte, liens).
Sans Mailpit, l'API démarre quand même : un échec d'envoi est loggé (`Envoi de mail impossible`) et n'affecte jamais la requête.
Les liens des mails pointent vers `APP_URL` (ex. `http://localhost:5173/#/reset-password?token=…`).

## Fonctionnalités

**Comptes et accès**
- Inscription publique : le compte est créé **inactif** et doit être activé par un administrateur.
- Connexion, déconnexion, session persistante (refresh token), page « Mon profil ».
- Changement de mot de passe (révoque les autres sessions) et **mot de passe oublié** par lien à usage unique.
- Gestion des utilisateurs (création, modification, activation, suppression) et de leurs permissions.

**Tickets**
- Création (titre, description, priorité, catégorie), modification, changement de statut, assignation, suppression.
- Statuts : `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`. Priorités : `LOW`, `MEDIUM`, `HIGH`, `URGENT`. Catégories : `TECHNICAL`, `BILLING`, `ACCOUNT`, `OTHER`.
- Recherche filtrée (statut, priorité, catégorie) et paginée, liste « Mes tickets » (assignés à moi), compteurs par statut.
- Visibilité : un utilisateur sans `TICKET_VIEW_ALL` ne voit que les tickets qu'il a créés ou qui lui sont assignés.
- **Historique** complet de chaque ticket (qui a changé quoi) et **commentaires**.

**Notifications** : mails HTML soignés pour chaque étape importante (voir [Mails envoyés](#mails-envoyés)).

**Qualité** : documentation Swagger, journal d'audit, limitation de débit, tests unitaires.

## Architecture

```
src/
├── shared/                       # Shared kernel
│   ├── domain/                   #   AppError, Actor, PermissionSet, presets de rôles
│   ├── application/              #   Ports transverses (EventPublisher, Mailer, PasswordHasher, Logger), UseCase
│   ├── infrastructure/           #   InMemoryEventBus, NodemailerMailer, BcryptPasswordHasher, PinoLogger
│   └── presentation/http/        #   error-handler, validate (Zod), ApiResponse, asyncHandler
├── modules/<feature>/            # users · auth · tickets · comments · histories · notifications
│   ├── domain/                   #   Entités, règles métier, erreurs métier  (aucune dépendance)
│   ├── application/              #   Use cases, ports (interfaces), DTOs, événements, handlers
│   ├── infrastructure/           #   TypeORM, JWT, crypto… : implémentent les ports
│   └── presentation/http/        #   Controllers, presenters, routes, schémas Zod (Express)
└── main/                         # Composition root
    ├── container.ts              #   Injection de dépendances (câble ports → implémentations)
    ├── app.ts / server.ts        #   Express, middlewares, démarrage
    ├── register-event-listeners.ts, audit-log.handler.ts
    ├── openapi.ts, http/rate-limiters.ts, config/
    └── seed-admin.ts, seed-demo.ts
web/                              # Interface React (même découpage en couches)
```

**Règle de dépendance** : `presentation` / `infrastructure` → `application` → `domain`.
Rien dans `domain/` ni `application/` n'importe Express, TypeORM, JWT, bcrypt ou Zod. Les use cases dépendent d'interfaces
(`*.repository.ts`, `token.service.ts`, `password-hasher.port.ts`, `event-publisher.port.ts`, `logger.port.ts`) ; `main/container.ts` branche les implémentations.

- **Un use case = une fonctionnalité** = un fichier `*.use-case.ts` avec une méthode `execute(input)`.
- **Erreurs métier** : des `AppError` portant un `kind` ; seul `error-handler.ts` les traduit en statut HTTP.
- **Mappers** : les entités ORM ne sortent jamais de `infrastructure/` ; le domaine manipule ses propres entités.
- **Presenters** : la forme JSON est décidée en `presentation`, pas dans les use cases.

## Authentification et sécurité

**Règle de mot de passe** (API, formulaires et script d'admin) : 8 à 72 caractères, avec au moins une **minuscule**, une **majuscule**, un **chiffre** et un **caractère spécial**.
Le front affiche les critères qui se cochent en direct ; chaque champ a un bouton « œil » pour afficher la saisie.
Les mots de passe sont hachés avec bcrypt.

**Jetons**
- *Access token* JWT court (15 min) envoyé en `Authorization: Bearer`. À chaque requête, l'utilisateur est **relu en base** : désactivation ou changement de droits effectifs immédiatement.
- *Refresh token* JWT long (7 j), stocké **haché** (SHA-256) avec une « famille ».
- **Rotation** : chaque `/auth/refresh` émet un nouveau refresh token et révoque l'ancien.
- **Détection de réutilisation** : présenter un refresh token déjà consommé révoque toute sa famille (`TokenReuseError`).
- Les sessions sont révoquées à la désactivation du compte, au changement de mot de passe et à la réinitialisation.
- `GET /api/auth/me` renvoie l'utilisateur courant et ses permissions effectives.

**Mot de passe oublié**
1. `POST /api/auth/forgot-password` répond **toujours** le même message, que l'adresse existe ou non (pas d'énumération de comptes) : « *Si votre compte existe et est actif, vous allez recevoir un lien… Sinon, merci de contacter l'administrateur.* »
2. Un mail n'est envoyé **que pour un compte existant et actif**.
3. Le lien contient un jeton opaque de 256 bits ; seule son empreinte SHA-256 est stockée (`password_reset_tokens`). Il est **à usage unique** (même en cas de requêtes concurrentes) et expire (`PASSWORD_RESET_EXPIRES_IN`).
4. `POST /api/auth/reset-password` change le mot de passe, invalide les autres jetons, révoque toutes les sessions et envoie un mail de confirmation.

**Autres protections**
- Limitation de débit (`express-rate-limit`) : 20 requêtes / 15 min sur login, register, refresh, forgot-password et reset-password ; 300 / min sur le reste de l'API (réponse `429`).
- `helmet` (en-têtes de sécurité), validation stricte de toutes les entrées (Zod), messages d'erreur internes jamais exposés (500 générique).
- Secrets validés au démarrage (longueur, access ≠ refresh), `DB_SYNCHRONIZE` interdit en production.

## Permissions (bitmask)

Les droits ne reposent pas sur le rôle mais sur des **permissions** : chacune est **un bit** d'un `BigInt`
(`src/shared/domain/permissions.ts`, ex. `Permission.TICKET_ASSIGN = 1n << 4n`). Un ensemble de permissions tient dans un seul entier,
manipulé par le value object `PermissionSet` (`has`, `hasAny`, `with`, `without`, `isSubsetOf`) avec les opérateurs `&`, `|` et `~`.

| Bit | Permission | Droit |
|---|---|---|
| 0 | `TICKET_CREATE` | Créer des tickets |
| 1 | `TICKET_VIEW_ALL` | Voir tous les tickets |
| 2 | `TICKET_EDIT_ANY` | Modifier n'importe quel ticket |
| 3 | `TICKET_CHANGE_STATUS_ANY` | Changer le statut de n'importe quel ticket |
| 4 | `TICKET_ASSIGN` | Assigner des tickets |
| 5 | `TICKET_DELETE` | Supprimer des tickets |
| 6 | `COMMENT_DELETE_ANY` | Supprimer n'importe quel message |
| 7 | `USER_VIEW_ALL` | Voir tous les utilisateurs |
| 8 | `USER_CREATE` | Créer des utilisateurs |
| 9 | `USER_UPDATE` | Modifier et activer des utilisateurs |
| 10 | `USER_DELETE` | Supprimer des utilisateurs |
| 11 | `USER_MANAGE_PERMISSIONS` | Gérer les rôles et permissions |

- Un **rôle** (`USER`, `ADMIN`) est un simple **préréglage** de permissions (`role-permissions.ts`) : `USER` = `TICKET_CREATE`, `ADMIN` = toutes.
- Un compte peut être **personnalisé** : la colonne `customPermissions` (`bigint` Postgres) vaut `NULL` = « celles du rôle ».
- Les use cases appellent `assertCan(actor, Permission.X)` : **un seul point de contrôle**, aucun `if (role === …)` dans la logique métier.
- **Anti-escalade** : on ne peut accorder que des permissions qu'on possède (`isSubsetOf`), et il faut `USER_MANAGE_PERMISSIONS`. On ne peut pas modifier ses propres accès ni se désactiver.
- Un `BigInt` n'est pas sérialisable en JSON : l'API échange les permissions en **chaîne décimale** (`"4095"`). `GET /api/permissions` fournit le catalogue (clé, libellé, groupe, bit) et les préréglages, le front n'a donc pas à connaître les bits.
- ⚠ Ne jamais réutiliser ni renuméroter un bit existant : il est persisté en base.

## Événements

Les use cases publient des événements sur un bus (`InMemoryEventBus`, derrière le port `EventPublisher`) sans connaître leurs consommateurs : le noyau métier est **découplé** des effets de bord.
Les handlers sont enregistrés dans `main/register-event-listeners.ts` ; une erreur dans un handler est loggée et **ne remonte jamais** à la requête.

| Événement | Publié par | Réactions |
|---|---|---|
| `user.registered` | Inscription | Mail au demandeur + mail aux admins |
| `user.created` | Création par un admin | Mail de bienvenue |
| `user.activated` | Activation d'un compte | Mail « compte activé » |
| `user.deactivated` | Désactivation | **Révocation de toutes les sessions** (module auth) |
| `user.deleted` | Suppression | **Désassignation des tickets** de l'utilisateur (module tickets) |
| `ticket.created` / `updated` / `assigned` / `deleted` | Use cases tickets | Mails ciblés ; audit |
| `comment.created` | Nouveau commentaire | Mail aux participants |
| `auth.password-reset-requested` | Mot de passe oublié | Mail avec le lien |
| `auth.password-reset-completed` | Réinitialisation | Mail de confirmation |

Tous les événements alimentent aussi le [journal d'audit](#logs-et-audit).

## Mails envoyés

Mails HTML (bande de couleur, icône, bouton, lien de secours) avec version texte, générés par `modules/notifications`
(`AccountNotifier`, `TicketNotifier`, port `Mailer` → `NodemailerMailer`). L'auteur d'une action n'est pas prévenu de sa propre action
(sauf l'accusé de réception à la création d'un ticket).

| Situation | Destinataires |
|---|---|
| Inscription (`/auth/register`) | Le demandeur : « demande bien reçue, vous serez prévenu(e) dès que votre compte sera actif » ; les admins : « compte à activer » |
| Compte activé par un admin | L'utilisateur : explique de passer par « Mot de passe oublié ? » pour définir son mot de passe |
| Compte créé par un admin | Le nouvel utilisateur (bienvenue) |
| Mot de passe oublié | **Uniquement** un compte existant et actif : lien à usage unique |
| Mot de passe réinitialisé | L'utilisateur (confirmation de sécurité, sessions fermées) |
| Ticket créé | Les admins, la personne assignée si assignation immédiate, le créateur (accusé de réception) |
| Ticket assigné / réassigné | Nouvelle personne assignée, ancienne personne assignée (retrait), créateur (pris en charge) |
| Ticket modifié (titre, description, priorité, catégorie) | Créateur + assigné, avec le détail avant → après |
| Ticket résolu / fermé / changement de statut | Créateur + assigné |
| Nouvelle réponse | Créateur + assigné |

## Référence de l'API

Documentation interactive et à jour : **http://localhost:4000/api/docs** (générée depuis les schémas Zod des routes : une seule source de vérité).
Authentification : en-tête `Authorization: Bearer <accessToken>`.

| Méthode | Route | Description |
|---|---|---|
| `GET` | `/health` | État du service |
| `POST` | `/api/auth/register` | Demande de compte (inactif) |
| `POST` | `/api/auth/login` | Connexion → access + refresh token |
| `POST` | `/api/auth/refresh` | Rotation du refresh token |
| `POST` | `/api/auth/logout` | Révoque le refresh token |
| `POST` | `/api/auth/forgot-password` | Demande de lien de réinitialisation (réponse générique) |
| `POST` | `/api/auth/reset-password` | Nouveau mot de passe avec le jeton du mail |
| `GET` | `/api/auth/me` | Utilisateur courant et permissions |
| `PATCH` | `/api/auth/me/password` | Changer son mot de passe |
| `GET` `POST` | `/api/users` | Lister (`USER_VIEW_ALL`) / créer (`USER_CREATE`) |
| `GET` `PATCH` `DELETE` | `/api/users/:id` | Détail / modifier (`USER_UPDATE`) / supprimer (`USER_DELETE`) |
| `GET` | `/api/permissions` | Catalogue des permissions et préréglages |
| `GET` `POST` | `/api/tickets` | Lister / créer (`TICKET_CREATE`) |
| `GET` | `/api/tickets/search` | Recherche filtrée : `status`, `priority`, `category`, `page`, `limit` (≤ 100) |
| `GET` | `/api/tickets/assigned` | Tickets qui me sont assignés |
| `GET` `PATCH` `DELETE` | `/api/tickets/:id` | Détail / modifier / supprimer (`TICKET_DELETE`) |
| `PATCH` | `/api/tickets/:id/assign` | Assigner ou désassigner (`TICKET_ASSIGN`) |
| `GET` `POST` | `/api/tickets/:ticketId/comments` | Commentaires d'un ticket / en ajouter |
| `PATCH` `DELETE` | `/api/comments/:id` | Modifier (auteur) / supprimer (auteur ou `COMMENT_DELETE_ANY`) |
| `GET` | `/api/tickets/:ticketId/history` | Historique d'un ticket |

**Format des réponses**

```jsonc
{ "success": true, "data": { … } }                                   // succès
{ "success": true, "data": [ … ], "pagination": { "total": 42, "page": 1, "limit": 10, "totalPages": 5 } }
{ "success": true, "message": "Déconnexion réussie." }
```

Exemple :

```bash
TOKEN=$(curl -s localhost:4000/api/auth/login -H 'content-type: application/json' \
  -d "{\"email\":\"$DEMO_ADMIN_EMAIL\",\"password\":\"$DEMO_ADMIN_PASSWORD\"}" | jq -r .data.accessToken)

curl -s localhost:4000/api/tickets/search?status=OPEN -H "authorization: Bearer $TOKEN"
```

## Gestion des erreurs

Format **unique** pour toutes les erreurs, produit par `shared/presentation/http/error-handler.ts` :

```json
{ "success": false, "code": "err-zod-400", "message": "Validation Zod Failed",
  "details": { "fields": [{ "field": "title", "message": "Le titre est trop court" }] } }
```

| `kind` métier | HTTP | Exemples de `code` |
|---|---|---|
| `VALIDATION` | 400 | `err-zod-400`, `err-json-400`, `err-permissions-400`, `err-auth-reset-400` |
| `UNAUTHENTICATED` | 401 | `err-auth-401`, `err-auth-required-401`, `err-auth-reuse-401` |
| `FORBIDDEN` | 403 | `err-auth-forbidden-403`, `err-auth-inactive-403` |
| `NOT_FOUND` | 404 | `err-route-404`, erreurs `*NotFoundError` |
| `CONFLICT` | 409 | Email déjà utilisé |
| — | 429 | `err-too-many-requests-429` |
| — | 500 | `err-internal-500` (message générique, détail dans les logs seulement) |

## Logs et audit

`pino` derrière le port `Logger` (`shared/application/ports/logger.port.ts`) : lisible en dev (`pino-pretty`), JSON en production. `LOG_LEVEL` règle la verbosité.
Chaque événement métier produit une **ligne d'audit structurée** (`event`, `actorId`, `ticketId`, `userId`…) via `main/audit-log.handler.ts`.
Les jetons et mots de passe ne sont jamais loggés.

## Tests

```bash
npm test             # vitest run
npm run typecheck
```

Couverture : bitmask et rôles (`PermissionSet`, `assertCan`), règle de mot de passe, rotation et réutilisation des refresh tokens,
mot de passe oublié (compte inconnu/inactif, jeton expiré/utilisé/concurrent), format d'erreur HTTP, génération OpenAPI, audit, gabarits de mails.
Les use cases se testent avec de simples doubles des ports, sans base de données.

## Interface web

React 19 + Vite, dans `web/`, organisée comme l'API : `domain/` (modèles, règle de mot de passe, permissions) → `application/` (use cases, ports `*Gateway`) → `infrastructure/` (client HTTP, stockage de session) → `presentation/` (pages, composants).

- Pages : connexion / inscription / mot de passe oublié / nouveau mot de passe, tickets (liste, filtres, compteurs), « Mes tickets », détail d'un ticket (commentaires, historique, assignation), utilisateurs et permissions, profil.
- Le client HTTP renouvelle automatiquement l'access token et ramène à la connexion si la session expire.
- Menus et actions affichés selon les **permissions** de l'utilisateur.
- Responsive (barre latérale compacte, tableaux adaptés) et accessible (libellés ARIA, focus visibles).
- Les liens des mails utilisent le routage par ancre : `#/tickets/:id`, `#/users`, `#/forgot-password`, `#/reset-password?token=…`.
