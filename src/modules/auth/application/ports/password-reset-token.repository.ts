import type { PasswordResetToken } from "../../domain/password-reset-token.entity";

export interface NewPasswordResetToken {
  userId: string;
  tokenHash: string;
  expiresAt: Date;
}

export interface PasswordResetTokenRepository {
  create(data: NewPasswordResetToken): Promise<PasswordResetToken>;
  findByHash(tokenHash: string): Promise<PasswordResetToken | null>;
  /** Marque le jeton comme utilisé. `false` si déjà consommé (garantit l'usage unique, même en concurrence). */
  consume(id: string): Promise<boolean>;
  invalidateAllForUser(userId: string): Promise<void>;
}
