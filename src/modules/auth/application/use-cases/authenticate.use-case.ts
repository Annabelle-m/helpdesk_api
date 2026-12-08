import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { InvalidAccessTokenError } from "../../domain/auth.errors";
import type { TokenService } from "../ports/token.service";

export interface AuthenticateInput {
  accessToken: string;
}

export class AuthenticateUseCase implements UseCase<AuthenticateInput, Actor> {
  constructor(
    private readonly tokenService: TokenService,
    private readonly users: UserRepository
  ) {}

  async execute({ accessToken }: AuthenticateInput): Promise<Actor> {
    let userId: string;

    try {
      userId = this.tokenService.verifyAccessToken(accessToken).userId;
    } catch {
      throw new InvalidAccessTokenError();
    }

    const user = await this.users.findById(userId);

    if (!user || !user.active) {
      throw new InvalidAccessTokenError();
    }

    return { id: user.id, role: user.role, permissions: user.permissions };
  }
}
