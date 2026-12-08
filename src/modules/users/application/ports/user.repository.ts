import type { UserRole } from "../../../../shared/domain/actor";
import type { PermissionSet } from "../../../../shared/domain/permissions";
import type { User } from "../../domain/user.entity";

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  customPermissions?: PermissionSet | null;
}

export interface UserChanges {
  name?: string;
  email?: string;
  role?: UserRole;
  active?: boolean;
  passwordHash?: string;
  customPermissions?: PermissionSet | null;
}

export interface UserRepository {
  findById(id: string): Promise<User | null>;
  findByIds(ids: string[]): Promise<User[]>;
  findByEmail(email: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  create(data: NewUser): Promise<User>;
  update(id: string, changes: UserChanges): Promise<User | null>;
  delete(id: string): Promise<boolean>;
}
