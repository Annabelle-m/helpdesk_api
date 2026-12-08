import type { UserRole } from "../../../../shared/domain/actor";
import type { User } from "../../domain/user.entity";

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  active: boolean;
  permissions: string;
  customPermissions: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const toUserDTO = (user: User): UserDTO => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  active: user.active,
  permissions: user.permissions.toString(),
  customPermissions: user.customPermissions !== null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});
