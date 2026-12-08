import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { validate } from "../../../../shared/presentation/http/validate.middleware";
import { idParamSchema } from "../../../../shared/presentation/http/schemas/id-param.schema";
import type { UserController } from "./user.controller";
import { createUserSchema, updateUserSchema } from "./user.schemas";

export function createUserRouter(controller: UserController, authenticate: RequestHandler): Router {
  const router = Router();

  router.post("/", authenticate, validate(createUserSchema), asyncHandler(controller.create));
  router.get("/", authenticate, asyncHandler(controller.findAll));
  router.get("/:id", authenticate, validate(idParamSchema, "params"), asyncHandler(controller.findById));
  router.patch("/:id", authenticate, validate(idParamSchema, "params"), validate(updateUserSchema), asyncHandler(controller.update));
  router.delete("/:id", authenticate, validate(idParamSchema, "params"), asyncHandler(controller.delete));

  return router;
}
