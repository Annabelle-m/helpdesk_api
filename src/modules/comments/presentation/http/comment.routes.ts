import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { validate } from "../../../../shared/presentation/http/validate.middleware";
import { idParamSchema, ticketIdParamSchema } from "../../../../shared/presentation/http/schemas/id-param.schema";
import type { CommentController } from "./comment.controller";
import { createCommentSchema, updateCommentSchema } from "./comment.schemas";

export function createCommentRouter(controller: CommentController, authenticate: RequestHandler): Router {
  const router = Router();

  router.post("/tickets/:ticketId/comments", authenticate, validate(ticketIdParamSchema, "params"), validate(createCommentSchema), asyncHandler(controller.create));
  router.get("/tickets/:ticketId/comments", authenticate, validate(ticketIdParamSchema, "params"), asyncHandler(controller.findByTicketId));
  router.patch("/comments/:id", authenticate, validate(idParamSchema, "params"), validate(updateCommentSchema), asyncHandler(controller.update));
  router.delete("/comments/:id", authenticate, validate(idParamSchema, "params"), asyncHandler(controller.delete));

  return router;
}
