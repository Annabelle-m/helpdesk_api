import { RefreshToken } from "../../domain/refresh-token.entity";
import type { RefreshTokenOrmEntity } from "./refresh-token.orm-entity";

export const toDomainRefreshToken = (orm: RefreshTokenOrmEntity): RefreshToken =>
  new RefreshToken({
    id: orm.id,
    userId: orm.userId,
    familyId: orm.familyId,
    tokenHash: orm.tokenHash,
    expiresAt: orm.expiresAt,
    revokedAt: orm.revokedAt ?? null,
    replacedByTokenId: orm.replacedByTokenId ?? null,
    createdAt: orm.createdAt
  });
