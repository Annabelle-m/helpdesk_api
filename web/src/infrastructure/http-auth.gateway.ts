import type { AuthGateway, Registration } from "../application/ports/auth.gateway";
import type { Session } from "../application/ports/session-store";
import type { User } from "../domain/user";
import type { HttpClient } from "./http-client";

export class HttpAuthGateway implements AuthGateway {
  constructor(private http: HttpClient) {}

  async login(email: string, password: string): Promise<Session> {
    return (await this.http.post<Session>("/auth/login", { email, password })).data;
  }

  async me(): Promise<User> {
    const { id, name, email, role, active, permissions, customPermissions } = (await this.http.get<User>("/auth/me")).data;
    return { id, name, email, role, active, permissions, customPermissions };
  }

  async register(input: Registration): Promise<void> {
    await this.http.post("/auth/register", input);
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<Session> {
    return (await this.http.patch<Session>("/auth/me/password", { currentPassword, newPassword })).data;
  }

  async requestPasswordReset(email: string): Promise<string> {
    return (await this.http.post("/auth/forgot-password", { email })).message ?? "";
  }

  async resetPassword(token: string, newPassword: string): Promise<void> {
    await this.http.post("/auth/reset-password", { token, newPassword });
  }

  async logout(refreshToken: string): Promise<void> {
    await this.http.post("/auth/logout", { refreshToken });
  }
}
