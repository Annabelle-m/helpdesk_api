import express from "express";
import cors from "cors";
import helmet from "helmet";
import { apiErrorHandler, apiNotFoundHandler } from "../shared/presentation/http/error-handler";
import swaggerUi from "swagger-ui-express";
import { openApiDocument } from "./openapi";
import { apiRateLimiter, authRateLimiter } from "./http/rate-limiters";
import type { Container } from "./container";

export function createApp({ routers }: Container) {
  const app = express();

  app.use("/api/docs", helmet({ contentSecurityPolicy: false }), swaggerUi.serve, swaggerUi.setup(openApiDocument));
  app.get("/api/openapi.json", (_req, res) => res.json(openApiDocument));

  app.use(helmet());
  app.use(cors());
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({
      success: true,
      message: "Helpdesk API is running",
      timestamp: new Date()
    });
  });

  app.use("/api", apiRateLimiter);
  app.use(["/api/auth/login", "/api/auth/register", "/api/auth/refresh", "/api/auth/forgot-password", "/api/auth/reset-password"], authRateLimiter);

  app.use("/api/tickets", routers.tickets);
  app.use("/api/users", routers.users);
  app.use("/api/permissions", routers.permissions);
  app.use("/api/auth", routers.auth);
  app.use("/api", routers.comments);
  app.use("/api", routers.histories);

  app.use(apiNotFoundHandler);
  app.use(apiErrorHandler);

  return app;
}
