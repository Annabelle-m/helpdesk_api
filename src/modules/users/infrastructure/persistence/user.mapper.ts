import { PermissionSet } from "../../../../shared/domain/permissions";
import { User } from "../../domain/user.entity";
import type { UserOrmEntity } from "./user.orm-entity";

export const toDomainUser = (orm: UserOrmEntity): User =>
  new User({
    id: orm.id,
    name: orm.name,
    email: orm.email,
    passwordHash: orm.passwordHash,
    role: orm.role,
    active: orm.active ?? true,
    customPermissions: orm.customPermissions == null ? null : PermissionSet.fromStored(orm.customPermissions),
    createdAt: orm.createdAt,
    updatedAt: orm.updatedAt
  });
