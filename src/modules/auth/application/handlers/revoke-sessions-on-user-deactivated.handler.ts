import type { UserDeactivatedEvent } from "../../../users/application/events/user.events";
import type { RefreshTokenRepository } from "../ports/refresh-token.repository";

export class RevokeSessionsOnUserDeactivated {
  constructor(private readonly refreshTokens: RefreshTokenRepository) {}

  async handle({ payload: { user } }: UserDeactivatedEvent): Promise<void> {
    await this.refreshTokens.revokeAllForUser(user.id);
  }
}
