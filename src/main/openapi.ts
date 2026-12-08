import { z } from "zod";
import { loginSchema, refreshTokenSchema, registerSchema, changePasswordSchema, forgotPasswordSchema, resetPasswordSchema } from "../modules/auth/presentation/http/auth.schemas";
import { createUserSchema, updateUserSchema } from "../modules/users/presentation/http/user.schemas";
import { assignTicketSchema, createTicketSchema, searchTicketsSchema, updateTicketSchema } from "../modules/tickets/presentation/http/ticket.schemas";
import { createCommentSchema, updateCommentSchema } from "../modules/comments/presentation/http/comment.schemas";

/** Les schémas Zod des routes sont la source de vérité : on les convertit en JSON Schema. */
const json = (schema: z.ZodType) => {
  const { $schema: _ignored, ...rest } = z.toJSONSchema(schema, { io: "input", unrepresentable: "any" }) as Record<string, unknown>;
  return rest;
};

const body = (schema: z.ZodType) => ({
  required: true,
  content: { "application/json": { schema: json(schema) } }
});

const idParam = (name = "id") => ({ name, in: "path", required: true, schema: { type: "string", format: "uuid" } });

const errorResponse = (description: string) => ({
  description,
  content: { "application/json": { schema: { $ref: "#/components/schemas/Error" } } }
});

const ok = (description = "Succès") => ({ description });
const secured = [{ bearerAuth: [] }];
const common = {
  400: errorResponse("Validation échouée"),
  401: errorResponse("Non authentifié"),
  403: errorResponse("Permission manquante"),
  404: errorResponse("Ressource introuvable")
};

const queryParams = (schema: z.ZodType) => {
  const s = json(schema) as { properties: Record<string, object> };
  return Object.entries(s.properties).map(([name, sch]) => ({ name, in: "query", required: false, schema: sch }));
};

export const openApiDocument = {
  openapi: "3.0.3",
  info: {
    title: "Helpdesk API",
    version: "1.0.0",
    description:
      "API de gestion de tickets. Les droits reposent sur un bitmask de permissions (chaîne décimale, cf. `GET /api/permissions`). " +
      "Comptes de démo (dev) : voir `DEMO_*` dans `.env` (`npm run seed:demo`). Les mails sont visibles dans Mailpit (http://localhost:8025). " +
      "Authentification : `Authorization: Bearer <accessToken>`, renouvelable via `/api/auth/refresh` (rotation + détection de réutilisation)."
  },
  tags: ["Auth", "Users", "Permissions", "Tickets", "Comments", "History"].map((name) => ({ name })),
  components: {
    securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    schemas: {
      Error: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          code: { type: "string", example: "err-zod-400" },
          message: { type: "string" },
          details: {}
        }
      }
    }
  },
  paths: {
    "/health": { get: { summary: "État du service", responses: { 200: ok() } } },

    "/api/auth/register": {
      post: { tags: ["Auth"], summary: "Créer un compte (inactif jusqu'à activation par un admin)", requestBody: body(registerSchema), responses: { 201: ok("Compte créé"), 400: common[400], 409: errorResponse("Email déjà utilisé"), 429: errorResponse("Trop de tentatives") } }
    },
    "/api/auth/login": {
      post: { tags: ["Auth"], summary: "Connexion", requestBody: body(loginSchema), responses: { 200: ok("Access + refresh token"), 401: common[401], 429: errorResponse("Trop de tentatives") } }
    },
    "/api/auth/refresh": {
      post: { tags: ["Auth"], summary: "Rotation du refresh token", description: "Réutiliser un refresh token déjà consommé révoque toute sa famille.", requestBody: body(refreshTokenSchema), responses: { 200: ok("Nouveaux tokens"), 401: common[401], 429: errorResponse("Trop de tentatives") } }
    },
    "/api/auth/logout": {
      post: { tags: ["Auth"], summary: "Déconnexion (révoque le refresh token)", requestBody: body(refreshTokenSchema), responses: { 200: ok("Déconnecté") } }
    },
    "/api/auth/forgot-password": {
      post: { tags: ["Auth"], summary: "Demander un lien de réinitialisation du mot de passe", description: "Réponse identique que le compte existe ou non (pas d'énumération). Le mail n'est envoyé qu'à un compte existant et actif.", requestBody: body(forgotPasswordSchema), responses: { 200: ok("Message générique"), 400: common[400], 429: errorResponse("Trop de tentatives") } }
    },
    "/api/auth/reset-password": {
      post: { tags: ["Auth"], summary: "Choisir un nouveau mot de passe avec le jeton reçu par mail", description: "Jeton à usage unique ; révoque toutes les sessions.", requestBody: body(resetPasswordSchema), responses: { 200: ok("Mot de passe modifié"), 400: common[400], 429: errorResponse("Trop de tentatives") } }
    },
    "/api/auth/me": {
      get: { tags: ["Auth"], summary: "Utilisateur courant (session)", security: secured, responses: { 200: ok(), 401: common[401] } }
    },
    "/api/auth/me/password": {
      patch: { tags: ["Auth"], summary: "Changer son mot de passe (révoque les autres sessions)", security: secured, requestBody: body(changePasswordSchema), responses: { 200: ok("Nouveaux tokens"), 400: common[400], 401: common[401] } }
    },

    "/api/users": {
      post: { tags: ["Users"], summary: "Créer un utilisateur (USER_CREATE)", security: secured, requestBody: body(createUserSchema), responses: { 201: ok(), 400: common[400], 403: common[403], 409: errorResponse("Email déjà utilisé") } },
      get: { tags: ["Users"], summary: "Lister les utilisateurs (USER_VIEW_ALL)", security: secured, responses: { 200: ok(), 403: common[403] } }
    },
    "/api/users/{id}": {
      get: { tags: ["Users"], summary: "Détail d'un utilisateur", security: secured, parameters: [idParam()], responses: { 200: ok(), ...common } },
      patch: { tags: ["Users"], summary: "Modifier un utilisateur (USER_UPDATE ; permissions : USER_MANAGE_PERMISSIONS)", security: secured, parameters: [idParam()], requestBody: body(updateUserSchema), responses: { 200: ok(), ...common } },
      delete: { tags: ["Users"], summary: "Supprimer un utilisateur (USER_DELETE)", security: secured, parameters: [idParam()], responses: { 200: ok(), ...common } }
    },
    "/api/permissions": {
      get: { tags: ["Permissions"], summary: "Catalogue des permissions (clé, libellé, bit) et préréglages de rôles", security: secured, responses: { 200: ok(), 401: common[401] } }
    },

    "/api/tickets": {
      post: { tags: ["Tickets"], summary: "Créer un ticket (TICKET_CREATE)", security: secured, requestBody: body(createTicketSchema), responses: { 201: ok(), 400: common[400], 401: common[401], 403: common[403] } },
      get: { tags: ["Tickets"], summary: "Lister les tickets visibles", security: secured, responses: { 200: ok(), 401: common[401] } }
    },
    "/api/tickets/search": {
      get: { tags: ["Tickets"], summary: "Recherche filtrée et paginée", security: secured, parameters: queryParams(searchTicketsSchema), responses: { 200: ok(), 400: common[400], 401: common[401] } }
    },
    "/api/tickets/assigned": {
      get: { tags: ["Tickets"], summary: "Tickets qui me sont assignés", security: secured, responses: { 200: ok(), 401: common[401] } }
    },
    "/api/tickets/{id}": {
      get: { tags: ["Tickets"], summary: "Détail d'un ticket", security: secured, parameters: [idParam()], responses: { 200: ok(), ...common } },
      patch: { tags: ["Tickets"], summary: "Modifier un ticket", security: secured, parameters: [idParam()], requestBody: body(updateTicketSchema), responses: { 200: ok(), ...common } },
      delete: { tags: ["Tickets"], summary: "Supprimer un ticket (TICKET_DELETE)", security: secured, parameters: [idParam()], responses: { 200: ok(), ...common } }
    },
    "/api/tickets/{id}/assign": {
      patch: { tags: ["Tickets"], summary: "Assigner / désassigner (TICKET_ASSIGN)", security: secured, parameters: [idParam()], requestBody: body(assignTicketSchema), responses: { 200: ok(), ...common } }
    },

    "/api/tickets/{ticketId}/comments": {
      post: { tags: ["Comments"], summary: "Commenter un ticket", security: secured, parameters: [idParam("ticketId")], requestBody: body(createCommentSchema), responses: { 201: ok(), ...common } },
      get: { tags: ["Comments"], summary: "Commentaires d'un ticket", security: secured, parameters: [idParam("ticketId")], responses: { 200: ok(), ...common } }
    },
    "/api/comments/{id}": {
      patch: { tags: ["Comments"], summary: "Modifier son commentaire", security: secured, parameters: [idParam()], requestBody: body(updateCommentSchema), responses: { 200: ok(), ...common } },
      delete: { tags: ["Comments"], summary: "Supprimer un commentaire (auteur ou COMMENT_DELETE_ANY)", security: secured, parameters: [idParam()], responses: { 200: ok(), ...common } }
    },
    "/api/tickets/{ticketId}/history": {
      get: { tags: ["History"], summary: "Historique d'un ticket", security: secured, parameters: [idParam("ticketId")], responses: { 200: ok(), ...common } }
    }
  }
};
