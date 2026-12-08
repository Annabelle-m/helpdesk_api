import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import type { PermissionController } from "./permission.controller";

export function createPermissionRouter(controller: PermissionController, authenticate: RequestHandler): Router {
  const router = Router();

  router.get("/", authenticate, asyncHandler(controller.catalog));

  return router;
}
