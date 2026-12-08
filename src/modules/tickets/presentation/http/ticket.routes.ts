import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { validate } from "../../../../shared/presentation/http/validate.middleware";
import { idParamSchema } from "../../../../shared/presentation/http/schemas/id-param.schema";
import type { TicketController } from "./ticket.controller";
import {
  assignTicketSchema,
  createTicketSchema,
  searchTicketsSchema,
  updateTicketSchema
} from "./ticket.schemas";

export function createTicketRouter(controller: TicketController, authenticate: RequestHandler): Router {
  const router = Router();

  router.post("/", authenticate, validate(createTicketSchema), asyncHandler(controller.create));
  router.get("/", authenticate, asyncHandler(controller.findAll));
  router.get("/search", authenticate, validate(searchTicketsSchema, "query"), asyncHandler(controller.findWithFilters));
  router.get("/assigned", authenticate, asyncHandler(controller.findAssignedTo));
  router.get("/:id", authenticate, validate(idParamSchema, "params"), asyncHandler(controller.findById));
  router.patch("/:id", authenticate, validate(idParamSchema, "params"), validate(updateTicketSchema), asyncHandler(controller.update));
  router.patch("/:id/assign", authenticate, validate(idParamSchema, "params"), validate(assignTicketSchema), asyncHandler(controller.assign));
  router.delete("/:id", authenticate, validate(idParamSchema, "params"), asyncHandler(controller.delete));

  return router;
}
