import type { UserRole } from "../../../shared/domain/actor";
import type { PermissionSet } from "../../../shared/domain/permissions";
import { permissionsForRole } from "../../../shared/domain/role-permissions";

export interface UserProps {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  active: boolean;
  customPermissions: PermissionSet | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface User extends Readonly<UserProps> {}

export class User {
  constructor(props: UserProps) {
    Object.assign(this, props);
  }

  get permissions(): PermissionSet {
    return this.customPermissions ?? permissionsForRole(this.role);
  }
}
