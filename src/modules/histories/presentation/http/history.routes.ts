import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { validate } from "../../../../shared/presentation/http/validate.middleware";
import { ticketIdParamSchema } from "../../../../shared/presentation/http/schemas/id-param.schema";
import type { HistoryController } from "./history.controller";

export function createHistoryRouter(controller: HistoryController, authenticate: RequestHandler): Router {
  const router = Router();

  router.get(
    "/tickets/:ticketId/history",
    authenticate,
    validate(ticketIdParamSchema, "params"),
    asyncHandler(controller.findByTicketId)
  );

  return router;
}
