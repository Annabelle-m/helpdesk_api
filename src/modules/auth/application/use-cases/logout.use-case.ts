import type { UseCase } from "../../../../shared/application/use-case";
import { InvalidTokenError } from "../../domain/auth.errors";
import type { RefreshTokenRepository } from "../ports/refresh-token.repository";
import type { RefreshTokenClaims, TokenService } from "../ports/token.service";

export interface LogoutInput {
  refreshToken: string;
}

export class LogoutUseCase implements UseCase<LogoutInput, void> {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute({ refreshToken }: LogoutInput): Promise<void> {
    let claims: RefreshTokenClaims;

    try {
      claims = this.tokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new InvalidTokenError();
    }

    const stored = await this.refreshTokens.findByHash(this.tokenService.hashToken(refreshToken));

    if (!stored || !stored.matches(claims)) {
      throw new InvalidTokenError();
    }

    if (!stored.isRevoked()) {
      await this.refreshTokens.revoke(stored.id);
    }
  }
}
