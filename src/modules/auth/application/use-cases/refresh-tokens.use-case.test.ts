import { describe, expect, it, vi } from "vitest";
import { RefreshTokensUseCase } from "./refresh-tokens.use-case";
import { RefreshToken } from "../../domain/refresh-token.entity";
import { InvalidTokenError, TokenReuseError } from "../../domain/auth.errors";
import { User } from "../../../users/domain/user.entity";

const claims = { tokenId: "t1", userId: "u1", familyId: "f1" };
const future = new Date(Date.now() + 60_000);

const stored = (over: Partial<ConstructorParameters<typeof RefreshToken>[0]> = {}) =>
  new RefreshToken({ id: "t1", userId: "u1", familyId: "f1", tokenHash: "h", expiresAt: future, revokedAt: null, replacedByTokenId: null, createdAt: new Date(), ...over });

const user = (active = true) =>
  new User({ id: "u1", name: "A", email: "a@a.fr", passwordHash: "x", role: "USER", active, customPermissions: null, createdAt: new Date(), updatedAt: new Date() });

function setup(token: RefreshToken | null, u: User | null = user()) {
  const refreshTokens = { findByHash: vi.fn().mockResolvedValue(token), revokeFamily: vi.fn(), rotate: vi.fn() };
  const tokenService = {
    verifyRefreshToken: vi.fn().mockReturnValue(claims),
    hashToken: vi.fn((t: string) => `hash-${t}`),
    createAccessToken: vi.fn().mockReturnValue("access"),
    createRefreshToken: vi.fn().mockReturnValue({ token: "next", tokenId: "t2", familyId: "f1", expiresAt: future })
  };
  const users = { findById: vi.fn().mockResolvedValue(u) };
  const useCase = new RefreshTokensUseCase(users as never, refreshTokens as never, tokenService as never);
  return { useCase, refreshTokens, tokenService };
}

describe("RefreshTokensUseCase", () => {
  it("fait tourner le token et renvoie une nouvelle paire", async () => {
    const { useCase, refreshTokens } = setup(stored());
    await expect(useCase.execute({ refreshToken: "old" })).resolves.toEqual({ accessToken: "access", refreshToken: "next" });
    expect(refreshTokens.rotate).toHaveBeenCalledWith("t1", expect.objectContaining({ id: "t2", familyId: "f1" }));
  });

  it("détecte la réutilisation : révoque toute la famille", async () => {
    const { useCase, refreshTokens } = setup(stored({ revokedAt: new Date() }));
    await expect(useCase.execute({ refreshToken: "old" })).rejects.toBeInstanceOf(TokenReuseError);
    expect(refreshTokens.revokeFamily).toHaveBeenCalledWith("f1");
    expect(refreshTokens.rotate).not.toHaveBeenCalled();
  });

  it("refuse un token inconnu ou expiré", async () => {
    await expect(setup(null).useCase.execute({ refreshToken: "x" })).rejects.toBeInstanceOf(InvalidTokenError);
    await expect(setup(stored({ expiresAt: new Date(0) })).useCase.execute({ refreshToken: "x" })).rejects.toBeInstanceOf(InvalidTokenError);
  });

  it("refuse un compte désactivé", async () => {
    await expect(setup(stored(), user(false)).useCase.execute({ refreshToken: "x" })).rejects.toMatchObject({ kind: "FORBIDDEN" });
  });
});
