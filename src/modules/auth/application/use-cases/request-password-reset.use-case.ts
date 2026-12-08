import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { toUserDTO } from "../../../users/application/dtos/user.dto";
import type { PasswordResetTokenRepository } from "../ports/password-reset-token.repository";
import type { ResetTokenService } from "../ports/reset-token.service";
import type { PasswordResetRequestedEvent } from "../events/auth.events";

export interface RequestPasswordResetInput {
  email: string;
}

/**
 * Ne révèle jamais si l'adresse existe : le résultat est identique dans tous les cas.
 * Un lien n'est émis (via événement → mail) que pour un compte existant ET actif.
 */
export class RequestPasswordResetUseCase implements UseCase<RequestPasswordResetInput, void> {
  constructor(
    private readonly users: UserRepository,
    private readonly resetTokens: PasswordResetTokenRepository,
    private readonly tokenService: ResetTokenService,
    private readonly events: EventPublisher,
    private readonly ttlMs: number
  ) {}

  async execute({ email }: RequestPasswordResetInput): Promise<void> {
    const user = await this.users.findByEmail(email);

    if (!user || !user.active) return;

    await this.resetTokens.invalidateAllForUser(user.id);

    const { token, tokenHash } = this.tokenService.generate();
    const expiresAt = new Date(Date.now() + this.ttlMs);

    await this.resetTokens.create({ userId: user.id, tokenHash, expiresAt });

    this.events.publish({
      name: "auth.password-reset-requested",
      payload: { user: toUserDTO(user), token, expiresAt }
    } satisfies PasswordResetRequestedEvent);
  }
}
