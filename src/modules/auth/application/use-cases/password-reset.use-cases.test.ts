import { describe, expect, it, vi } from "vitest";
import { RequestPasswordResetUseCase } from "./request-password-reset.use-case";
import { ResetPasswordUseCase } from "./reset-password.use-case";
import { PasswordResetToken } from "../../domain/password-reset-token.entity";
import { InvalidResetTokenError } from "../../domain/auth.errors";
import { CryptoResetTokenService } from "../../infrastructure/security/crypto-reset-token.service";
import { User } from "../../../users/domain/user.entity";

const user = (active = true) =>
  new User({ id: "u1", name: "Ada", email: "ada@x.fr", passwordHash: "old", role: "USER", active, customPermissions: null, createdAt: new Date(), updatedAt: new Date() });

const tokenService = new CryptoResetTokenService();

describe("RequestPasswordResetUseCase", () => {
  const setup = (found: User | null) => {
    const users = { findByEmail: vi.fn().mockResolvedValue(found) };
    const resetTokens = { invalidateAllForUser: vi.fn(), create: vi.fn() };
    const events = { publish: vi.fn() };
    return { events, resetTokens, useCase: new RequestPasswordResetUseCase(users as never, resetTokens as never, tokenService, events, 3_600_000) };
  };

  it("émet un jeton et un événement pour un compte actif", async () => {
    const { useCase, events, resetTokens } = setup(user());
    await useCase.execute({ email: "ada@x.fr" });
    const { payload } = events.publish.mock.calls[0][0];
    expect(events.publish.mock.calls[0][0].name).toBe("auth.password-reset-requested");
    expect(resetTokens.create).toHaveBeenCalledWith(expect.objectContaining({ userId: "u1", tokenHash: tokenService.hash(payload.token) }));
  });

  it("ne fait rien (sans erreur) pour un compte inconnu", async () => {
    const { useCase, events, resetTokens } = setup(null);
    await expect(useCase.execute({ email: "nobody@x.fr" })).resolves.toBeUndefined();
    expect(events.publish).not.toHaveBeenCalled();
    expect(resetTokens.create).not.toHaveBeenCalled();
  });

  it("ne fait rien pour un compte inactif", async () => {
    const { useCase, events } = setup(user(false));
    await useCase.execute({ email: "ada@x.fr" });
    expect(events.publish).not.toHaveBeenCalled();
  });
});

describe("ResetPasswordUseCase", () => {
  const stored = (over: Partial<ConstructorParameters<typeof PasswordResetToken>[0]> = {}) =>
    new PasswordResetToken({ id: "r1", userId: "u1", tokenHash: "h", expiresAt: new Date(Date.now() + 60_000), usedAt: null, createdAt: new Date(), ...over });

  const setup = (token: PasswordResetToken | null, found: User | null = user(), consumed = true) => {
    const users = { findById: vi.fn().mockResolvedValue(found), update: vi.fn() };
    const resetTokens = { findByHash: vi.fn().mockResolvedValue(token), consume: vi.fn().mockResolvedValue(consumed), invalidateAllForUser: vi.fn() };
    const refreshTokens = { revokeAllForUser: vi.fn() };
    const hasher = { hash: vi.fn().mockResolvedValue("new-hash") };
    const events = { publish: vi.fn() };
    const useCase = new ResetPasswordUseCase(users as never, resetTokens as never, refreshTokens as never, tokenService, hasher as never, events);
    return { useCase, users, resetTokens, refreshTokens, events };
  };

  it("change le mot de passe, consomme le jeton et révoque les sessions", async () => {
    const { useCase, users, resetTokens, refreshTokens, events } = setup(stored());
    await useCase.execute({ token: "t", newPassword: "Abcdef1!" });
    expect(users.update).toHaveBeenCalledWith("u1", { passwordHash: "new-hash" });
    expect(resetTokens.consume).toHaveBeenCalledWith("r1");
    expect(refreshTokens.revokeAllForUser).toHaveBeenCalledWith("u1");
    expect(events.publish).toHaveBeenCalledWith(expect.objectContaining({ name: "auth.password-reset-completed" }));
  });

  it.each([
    ["inconnu", null],
    ["expiré", stored({ expiresAt: new Date(0) })],
    ["déjà utilisé", stored({ usedAt: new Date() })]
  ])("refuse un jeton %s", async (_label, token) => {
    const { useCase, users } = setup(token as PasswordResetToken | null);
    await expect(useCase.execute({ token: "t", newPassword: "Abcdef1!" })).rejects.toBeInstanceOf(InvalidResetTokenError);
    expect(users.update).not.toHaveBeenCalled();
  });

  it("refuse si le compte est désactivé entre-temps", async () => {
    await expect(setup(stored(), user(false)).useCase.execute({ token: "t", newPassword: "Abcdef1!" })).rejects.toBeInstanceOf(InvalidResetTokenError);
  });

  it("refuse si le jeton est consommé en concurrence", async () => {
    const { useCase, users } = setup(stored(), user(), false);
    await expect(useCase.execute({ token: "t", newPassword: "Abcdef1!" })).rejects.toBeInstanceOf(InvalidResetTokenError);
    expect(users.update).not.toHaveBeenCalled();
  });
});
