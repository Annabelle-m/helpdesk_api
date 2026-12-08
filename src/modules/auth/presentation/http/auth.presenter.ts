import type { AuthTokensDTO } from "../../application/dtos/auth-tokens.dto";

export class AuthPresenter {
  static toHTTP(tokens: AuthTokensDTO) {
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken
    };
  }
}
