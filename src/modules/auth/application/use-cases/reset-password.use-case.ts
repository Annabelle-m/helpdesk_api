import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { PasswordHasher } from "../../../../shared/application/ports/password-hasher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { toUserDTO } from "../../../users/application/dtos/user.dto";
import { InvalidResetTokenError } from "../../domain/auth.errors";
import type { PasswordResetTokenRepository } from "../ports/password-reset-token.repository";
import type { RefreshTokenRepository } from "../ports/refresh-token.repository";
import type { ResetTokenService } from "../ports/reset-token.service";
import type { PasswordResetCompletedEvent } from "../events/auth.events";

export interface ResetPasswordInput {
  token: string;
  newPassword: string;
}

export class ResetPasswordUseCase implements UseCase<ResetPasswordInput, void> {
  constructor(
    private readonly users: UserRepository,
    private readonly resetTokens: PasswordResetTokenRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly tokenService: ResetTokenService,
    private readonly passwordHasher: PasswordHasher,
    private readonly events: EventPublisher
  ) {}

  async execute({ token, newPassword }: ResetPasswordInput): Promise<void> {
    const stored = await this.resetTokens.findByHash(this.tokenService.hash(token));

    if (!stored || !stored.isUsable()) throw new InvalidResetTokenError();

    const user = await this.users.findById(stored.userId);

    if (!user || !user.active) throw new InvalidResetTokenError();

    if (!(await this.resetTokens.consume(stored.id))) throw new InvalidResetTokenError();

    await this.users.update(user.id, { passwordHash: await this.passwordHasher.hash(newPassword) });
    await this.resetTokens.invalidateAllForUser(user.id);
    await this.refreshTokens.revokeAllForUser(user.id);

    this.events.publish({
      name: "auth.password-reset-completed",
      payload: { user: toUserDTO(user) }
    } satisfies PasswordResetCompletedEvent);
  }
}
