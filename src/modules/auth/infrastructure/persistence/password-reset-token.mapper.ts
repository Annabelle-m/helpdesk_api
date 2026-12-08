import { PasswordResetToken } from "../../domain/password-reset-token.entity";
import type { PasswordResetTokenOrmEntity } from "./password-reset-token.orm-entity";

export const toDomainPasswordResetToken = (orm: PasswordResetTokenOrmEntity): PasswordResetToken =>
  new PasswordResetToken({
    id: orm.id,
    userId: orm.userId,
    tokenHash: orm.tokenHash,
    expiresAt: orm.expiresAt,
    usedAt: orm.usedAt ?? null,
    createdAt: orm.createdAt
  });
