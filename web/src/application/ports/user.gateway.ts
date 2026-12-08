import type { User, UserRole } from "../../domain/user";

export interface NewUser {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  active?: boolean;
  permissions?: string | null;
}

export type UserPatch = Partial<{ name: string; email: string; role: UserRole; active: boolean; permissions: string | null }>;

export interface UserGateway {
  list(): Promise<User[]>;
  create(input: NewUser): Promise<User>;
  update(id: string, patch: UserPatch): Promise<User>;
  remove(id: string): Promise<void>;
}
