import { createHash, randomUUID } from "node:crypto";
import jwt, { type SignOptions } from "jsonwebtoken";
import { USER_ROLES, type UserRole } from "../../../../shared/domain/actor";
import type {
  AccessTokenClaims,
  IssuedRefreshToken,
  RefreshTokenClaims,
  TokenService
} from "../../application/ports/token.service";

export interface JwtConfig {
  access: { secret: string; expiresIn: SignOptions["expiresIn"] };
  refresh: { secret: string; expiresIn: SignOptions["expiresIn"]; expiresInMs: number };
}

export class JwtTokenService implements TokenService {
  constructor(private readonly config: JwtConfig) {}

  createAccessToken(userId: string, role: UserRole): string {
    return jwt.sign({ type: "access", role }, this.config.access.secret, {
      subject: userId,
      expiresIn: this.config.access.expiresIn
    });
  }

  createRefreshToken(userId: string, familyId?: string): IssuedRefreshToken {
    const tokenId = randomUUID();
    const tokenFamilyId = familyId ?? randomUUID();

    const token = jwt.sign({ type: "refresh", familyId: tokenFamilyId }, this.config.refresh.secret, {
      subject: userId,
      jwtid: tokenId,
      expiresIn: this.config.refresh.expiresIn
    });

    return {
      token,
      tokenId,
      familyId: tokenFamilyId,
      expiresAt: new Date(Date.now() + this.config.refresh.expiresInMs)
    };
  }

  verifyRefreshToken(token: string): RefreshTokenClaims {
    const decoded = jwt.verify(token, this.config.refresh.secret);

    if (
      typeof decoded === "string" ||
      decoded.type !== "refresh" ||
      !decoded.sub ||
      !decoded.jti ||
      typeof decoded.familyId !== "string"
    ) {
      throw new Error("Refresh Token invalide.");
    }

    return { tokenId: decoded.jti, userId: decoded.sub, familyId: decoded.familyId };
  }

  verifyAccessToken(token: string): AccessTokenClaims {
    const decoded = jwt.verify(token, this.config.access.secret);

    if (
      typeof decoded === "string" ||
      decoded.type !== "access" ||
      !decoded.sub ||
      !USER_ROLES.includes(decoded.role)
    ) {
      throw new Error("Access Token invalide.");
    }

    return { userId: decoded.sub, role: decoded.role as UserRole };
  }

  hashToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
