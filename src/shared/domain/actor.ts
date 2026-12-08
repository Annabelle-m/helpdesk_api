import { InsufficientPermissionsError } from "./errors/insufficient-permissions.error";
import type { PermissionSet } from "./permissions";

export const USER_ROLES = ["USER", "ADMIN"] as const;

export type UserRole = (typeof USER_ROLES)[number];

export interface Actor {
  readonly id: string;
  readonly role: UserRole;
  readonly permissions: PermissionSet;
}

export const can = (actor: Actor, permission: bigint): boolean => actor.permissions.has(permission);

export function assertCan(actor: Actor, permission: bigint): void {
  if (!can(actor, permission)) {
    throw new InsufficientPermissionsError();
  }
}

export function assertCanAny(actor: Actor, ...permissions: bigint[]): void {
  if (!actor.permissions.hasAny(...permissions)) {
    throw new InsufficientPermissionsError();
  }
}
