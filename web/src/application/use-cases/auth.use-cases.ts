import type { User } from "../../domain/user";
import type { AuthGateway, Registration } from "../ports/auth.gateway";
import type { SessionStore } from "../ports/session-store";

export class LoginUseCase {
  constructor(private auth: AuthGateway, private store: SessionStore) {}

  async execute(email: string, password: string): Promise<User> {
    this.store.save(await this.auth.login(email, password));
    return this.auth.me();
  }
}

export class RestoreSessionUseCase {
  constructor(private auth: AuthGateway, private store: SessionStore) {}

  async execute(): Promise<User | null> {
    if (!this.store.load()) return null;
    try {
      return await this.auth.me();
    } catch {
      this.store.clear();
      return null;
    }
  }
}

export class LogoutUseCase {
  constructor(private auth: AuthGateway, private store: SessionStore) {}

  async execute(): Promise<void> {
    const session = this.store.load();
    this.store.clear();
    if (session) await this.auth.logout(session.refreshToken).catch(() => undefined);
  }
}

export class RegisterUseCase {
  constructor(private auth: AuthGateway) {}
  execute(input: Registration): Promise<void> { return this.auth.register(input); }
}

export class ChangePasswordUseCase {
  constructor(private auth: AuthGateway, private store: SessionStore) {}

  async execute(currentPassword: string, newPassword: string): Promise<void> {
    this.store.save(await this.auth.changePassword(currentPassword, newPassword));
  }
}

export class RequestPasswordResetUseCase {
  constructor(private auth: AuthGateway) {}
  execute(email: string): Promise<string> { return this.auth.requestPasswordReset(email); }
}

export class ResetPasswordUseCase {
  constructor(private auth: AuthGateway) {}
  execute(token: string, newPassword: string): Promise<void> { return this.auth.resetPassword(token, newPassword); }
}
