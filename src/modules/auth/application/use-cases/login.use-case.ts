import type { UseCase } from "../../../../shared/application/use-case";
import type { PasswordHasher } from "../../../../shared/application/ports/password-hasher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { AccountInactiveError, InvalidCredentialsError } from "../../domain/auth.errors";
import type { SessionIssuer } from "../services/session-issuer.service";
import type { AuthTokensDTO } from "../dtos/auth-tokens.dto";

export interface LoginInput {
  email: string;
  password: string;
}

export class LoginUseCase implements UseCase<LoginInput, AuthTokensDTO> {
  constructor(
    private readonly users: UserRepository,
    private readonly sessions: SessionIssuer,
    private readonly passwordHasher: PasswordHasher
  ) {}

  async execute({ email, password }: LoginInput): Promise<AuthTokensDTO> {
    const user = await this.users.findByEmail(email);

    if (!user || !(await this.passwordHasher.compare(password, user.passwordHash))) {
      throw new InvalidCredentialsError();
    }

    if (!user.active) {
      throw new AccountInactiveError();
    }

    return this.sessions.open(user);
  }
}
