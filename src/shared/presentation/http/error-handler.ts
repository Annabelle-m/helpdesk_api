import { createLogger } from "../../infrastructure/logging/pino-logger";
import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { AppError, type ErrorKind } from "../../domain/errors/app-error";

const logger = createLogger("http");

const STATUS_BY_KIND: Record<ErrorKind, number> = {
  VALIDATION: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409
};

const send = (res: Response, status: number, code: string, message: string, details?: unknown) =>
  res.status(status).json({ success: false, code, message, details });

export const apiNotFoundHandler = (_req: Request, res: Response, _next: NextFunction) =>
  send(res, 404, "err-route-404", "Route introuvable.");

export const apiErrorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ZodError) {
    return send(res, 400, "err-zod-400", "Validation Zod Failed", {
      fields: err.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message
      }))
    });
  }

  if (err instanceof AppError) {
    return send(res, STATUS_BY_KIND[err.kind], err.code, err.message, err.details);
  }

  if (err instanceof SyntaxError && "body" in err) {
    return send(res, 400, "err-json-400", "Le corps de la requête n'est pas un JSON valide.");
  }

  logger.error("Erreur non gérée", { error: err });

  return send(res, 500, "err-internal-500", "Une erreur interne est survenue.");
};
