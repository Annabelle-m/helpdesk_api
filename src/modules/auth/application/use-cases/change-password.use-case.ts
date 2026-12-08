import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { PasswordHasher } from "../../../../shared/application/ports/password-hasher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import {
  AuthenticatedUserNotFoundError,
  PasswordUnchangedError,
  WrongCurrentPasswordError
} from "../../domain/auth.errors";
import type { RefreshTokenRepository } from "../ports/refresh-token.repository";
import type { SessionIssuer } from "../services/session-issuer.service";
import type { AuthTokensDTO } from "../dtos/auth-tokens.dto";

export interface ChangePasswordInput {
  actor: Actor;
  currentPassword: string;
  newPassword: string;
}

export class ChangePasswordUseCase implements UseCase<ChangePasswordInput, AuthTokensDTO> {
  constructor(
    private readonly users: UserRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly sessions: SessionIssuer,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute({ actor, currentPassword, newPassword }: ChangePasswordInput): Promise<AuthTokensDTO> {
    const user = await this.users.findById(actor.id);
    if (!user) throw new AuthenticatedUserNotFoundError();

    if (!(await this.passwordHasher.compare(currentPassword, user.passwordHash))) {
      throw new WrongCurrentPasswordError();
    }

    if (currentPassword === newPassword) {
      throw new PasswordUnchangedError();
    }

    await this.users.update(user.id, { passwordHash: await this.passwordHasher.hash(newPassword) });
    await this.refreshTokens.revokeAllForUser(user.id);

    return this.sessions.open(user);
  }
}
