import { Permission, PermissionSet } from "./permissions";
import type { UserRole } from "./actor";

const PRESETS: Record<UserRole, PermissionSet> = {
  USER: PermissionSet.of(Permission.TICKET_CREATE),
  ADMIN: PermissionSet.ALL
};

export const permissionsForRole = (role: UserRole): PermissionSet => PRESETS[role];
