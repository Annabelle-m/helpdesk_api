import type { UserRole } from "../../../../shared/domain/actor";

export interface IssuedRefreshToken {
  token: string;
  tokenId: string;
  familyId: string;
  expiresAt: Date;
}

export interface RefreshTokenClaims {
  tokenId: string;
  userId: string;
  familyId: string;
}

export interface AccessTokenClaims {
  userId: string;
  role: UserRole;
}

export interface TokenService {
  createAccessToken(userId: string, role: UserRole): string;
  createRefreshToken(userId: string, familyId?: string): IssuedRefreshToken;
  verifyRefreshToken(token: string): RefreshTokenClaims;
  verifyAccessToken(token: string): AccessTokenClaims;
  hashToken(token: string): string;
}
