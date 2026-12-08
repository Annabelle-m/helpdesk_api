import { describe, expect, it } from "vitest";
import express from "express";
import type { AddressInfo } from "node:net";
import { apiErrorHandler, apiNotFoundHandler } from "../shared/presentation/http/error-handler";
import { InsufficientPermissionsError } from "../shared/domain/errors/insufficient-permissions.error";
import { createTicketSchema } from "../modules/tickets/presentation/http/ticket.schemas";
import { validate } from "../shared/presentation/http/validate.middleware";
import { openApiDocument } from "./openapi";
import { describeEvent } from "./audit-log.handler";

async function call(app: express.Express, path: string, init?: RequestInit) {
  const server = app.listen(0);
  try {
    const res = await fetch(`http://127.0.0.1:${(server.address() as AddressInfo).port}${path}`, init);
    return { status: res.status, body: await res.json() };
  } finally {
    server.close();
  }
}

const app = express();
app.use(express.json());
app.get("/forbidden", () => { throw new InsufficientPermissionsError(); });
app.get("/boom", () => { throw new Error("secret interne"); });
app.post("/tickets", validate(createTicketSchema), (_req, res) => res.status(201).json({ success: true }));
app.use(apiNotFoundHandler);
app.use(apiErrorHandler);

describe("format d'erreur normalisé", () => {
  it("403 pour une permission manquante", async () => {
    const r = await call(app, "/forbidden");
    expect(r.status).toBe(403);
    expect(r.body).toMatchObject({ success: false, code: "err-auth-forbidden-403" });
  });

  it("404 sur route inconnue", async () => {
    expect((await call(app, "/nope")).status).toBe(404);
  });

  it("500 sans fuite du message interne", async () => {
    const r = await call(app, "/boom");
    expect(r.status).toBe(500);
    expect(JSON.stringify(r.body)).not.toContain("secret interne");
  });

  it("400 Zod avec la liste des champs", async () => {
    const r = await call(app, "/tickets", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
    expect(r.status).toBe(400);
    expect(r.body.details.fields.map((f: { field: string }) => f.field)).toEqual(expect.arrayContaining(["title", "priority"]));
  });

  it("400 sur JSON invalide", async () => {
    const r = await call(app, "/tickets", { method: "POST", headers: { "content-type": "application/json" }, body: "{" });
    expect(r.body.code).toBe("err-json-400");
  });
});

describe("OpenAPI", () => {
  it("documente les routes principales avec les schémas Zod", () => {
    expect(Object.keys(openApiDocument.paths)).toEqual(expect.arrayContaining(["/api/auth/login", "/api/tickets/{id}/assign"]));
    const create = openApiDocument.paths["/api/tickets"].post.requestBody.content["application/json"].schema as { required: string[] };
    expect(create.required).toEqual(expect.arrayContaining(["title", "priority"]));
  });
});

describe("audit log", () => {
  it("extrait acteur et ressource d'un événement", () => {
    expect(describeEvent({ name: "ticket.deleted", payload: { ticketId: "t", userId: "u" } })).toMatchObject({ actorId: "u", ticketId: "t" });
  });
});
