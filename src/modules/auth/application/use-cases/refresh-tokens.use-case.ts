import type { UseCase } from "../../../../shared/application/use-case";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import {
  AccountInactiveError,
  AuthenticatedUserNotFoundError,
  InvalidTokenError,
  TokenReuseError
} from "../../domain/auth.errors";
import type { RefreshTokenRepository } from "../ports/refresh-token.repository";
import type { RefreshTokenClaims, TokenService } from "../ports/token.service";
import type { AuthTokensDTO } from "../dtos/auth-tokens.dto";

export interface RefreshTokensInput {
  refreshToken: string;
}

export class RefreshTokensUseCase implements UseCase<RefreshTokensInput, AuthTokensDTO> {
  constructor(
    private readonly users: UserRepository,
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async execute({ refreshToken }: RefreshTokensInput): Promise<AuthTokensDTO> {
    let claims: RefreshTokenClaims;

    try {
      claims = this.tokenService.verifyRefreshToken(refreshToken);
    } catch {
      throw new InvalidTokenError();
    }

    const stored = await this.refreshTokens.findByHash(this.tokenService.hashToken(refreshToken));

    if (!stored) {
      throw new InvalidTokenError();
    }

    if (stored.isRevoked()) {
      await this.refreshTokens.revokeFamily(stored.familyId);
      throw new TokenReuseError();
    }

    if (!stored.matches(claims) || stored.isExpired()) {
      throw new InvalidTokenError();
    }

    const user = await this.users.findById(stored.userId);

    if (!user) {
      throw new AuthenticatedUserNotFoundError();
    }

    if (!user.active) {
      throw new AccountInactiveError();
    }

    const accessToken = this.tokenService.createAccessToken(user.id, user.role);
    const next = this.tokenService.createRefreshToken(user.id, stored.familyId);

    await this.refreshTokens.rotate(stored.id, {
      id: next.tokenId,
      userId: user.id,
      familyId: next.familyId,
      tokenHash: this.tokenService.hashToken(next.token),
      expiresAt: next.expiresAt
    });

    return { accessToken, refreshToken: next.token };
  }
}
