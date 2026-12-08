import { Router, type RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { validate } from "../../../../shared/presentation/http/validate.middleware";
import type { AuthController } from "./auth.controller";
import { changePasswordSchema, forgotPasswordSchema, loginSchema, resetPasswordSchema, refreshTokenSchema, registerSchema } from "./auth.schemas";

export function createAuthRouter(controller: AuthController, authenticate: RequestHandler): Router {
  const router = Router();

  router.post("/register", validate(registerSchema), asyncHandler(controller.register));
  router.post("/login", validate(loginSchema), asyncHandler(controller.login));
  router.post("/refresh", validate(refreshTokenSchema), asyncHandler(controller.refresh));
  router.post("/logout", validate(refreshTokenSchema), asyncHandler(controller.logout));
  router.post("/forgot-password", validate(forgotPasswordSchema), asyncHandler(controller.forgotPassword));
  router.post("/reset-password", validate(resetPasswordSchema), asyncHandler(controller.resetPassword));
  router.get("/me", authenticate, asyncHandler(controller.me));
  router.patch("/me/password", authenticate, validate(changePasswordSchema), asyncHandler(controller.changePassword));

  return router;
}
