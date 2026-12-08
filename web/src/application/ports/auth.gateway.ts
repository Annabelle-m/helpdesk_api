import type { User } from "../../domain/user";
import type { Session } from "./session-store";

export interface Registration {
  name: string;
  email: string;
  password: string;
}

export interface AuthGateway {
  login(email: string, password: string): Promise<Session>;
  register(input: Registration): Promise<void>;
  me(): Promise<User>;
  changePassword(currentPassword: string, newPassword: string): Promise<Session>;
  requestPasswordReset(email: string): Promise<string>;
  resetPassword(token: string, newPassword: string): Promise<void>;
  logout(refreshToken: string): Promise<void>;
}
