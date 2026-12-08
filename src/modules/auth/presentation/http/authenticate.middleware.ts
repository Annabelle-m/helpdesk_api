import type { RequestHandler } from "express";
import { asyncHandler } from "../../../../shared/presentation/http/async-handler";
import { AuthenticationRequiredError } from "../../domain/auth.errors";
import type { AuthenticateUseCase } from "../../application/use-cases/authenticate.use-case";

export const createAuthenticateMiddleware = (authenticate: AuthenticateUseCase): RequestHandler =>
  asyncHandler(async (req, _res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
      throw new AuthenticationRequiredError();
    }

    req.user = await authenticate.execute({ accessToken: authorization.split(" ")[1] });

    next();
  });
