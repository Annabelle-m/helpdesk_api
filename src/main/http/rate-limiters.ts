import rateLimit from "express-rate-limit";

const limiter = (windowMs: number, limit: number) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_req, res) =>
      res.status(429).json({
        success: false,
        code: "err-too-many-requests-429",
        message: "Trop de tentatives, réessayez plus tard."
      })
  });

/** Anti brute-force : login / register / refresh. */
export const authRateLimiter = limiter(15 * 60_000, 20);
/** Garde-fou global sur l'API. */
export const apiRateLimiter = limiter(60_000, 300);
