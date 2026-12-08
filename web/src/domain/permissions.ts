import type { UserRole } from "./user";

export type PermissionKey =
  | "TICKET_CREATE" | "TICKET_VIEW_ALL" | "TICKET_EDIT_ANY" | "TICKET_CHANGE_STATUS_ANY"
  | "TICKET_ASSIGN" | "TICKET_DELETE" | "COMMENT_DELETE_ANY"
  | "USER_VIEW_ALL" | "USER_CREATE" | "USER_UPDATE" | "USER_DELETE" | "USER_MANAGE_PERMISSIONS";

export interface PermissionDescriptor {
  key: PermissionKey;
  label: string;
  group: string;
  bit: string;
}

export interface PermissionCatalog {
  permissions: PermissionDescriptor[];
  rolePresets: Record<UserRole, string>;
}

export type Can = (key: PermissionKey) => boolean;

export const hasBit = (permissions: string, bit: string): boolean =>
  (BigInt(permissions) & BigInt(bit)) === BigInt(bit);

export const withBit = (permissions: string, bit: string, on: boolean): string => {
  const mask = BigInt(permissions);
  const flag = BigInt(bit);
  return (on ? mask | flag : mask & ~flag).toString();
};

export const hasPermission = (catalog: PermissionCatalog, permissions: string, key: PermissionKey): boolean => {
  const descriptor = catalog.permissions.find((p) => p.key === key);
  return !!descriptor && hasBit(permissions, descriptor.bit);
};

export const countPermissions = (catalog: PermissionCatalog, permissions: string): number =>
  catalog.permissions.filter((p) => hasBit(permissions, p.bit)).length;
