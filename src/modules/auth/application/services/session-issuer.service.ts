import type { RefreshTokenRepository } from "../ports/refresh-token.repository";
import type { TokenService } from "../ports/token.service";
import type { AuthTokensDTO } from "../dtos/auth-tokens.dto";
import type { UserRole } from "../../../../shared/domain/actor";

export class SessionIssuer {
  constructor(
    private readonly refreshTokens: RefreshTokenRepository,
    private readonly tokenService: TokenService
  ) {}

  async open(user: { id: string; role: UserRole }): Promise<AuthTokensDTO> {
    const accessToken = this.tokenService.createAccessToken(user.id, user.role);
    const refresh = this.tokenService.createRefreshToken(user.id);

    await this.refreshTokens.create({
      id: refresh.tokenId,
      userId: user.id,
      familyId: refresh.familyId,
      tokenHash: this.tokenService.hashToken(refresh.token),
      expiresAt: refresh.expiresAt
    });

    return { accessToken, refreshToken: refresh.token };
  }
}
