import { AppError } from "./errors/app-error";

export const Permission = {
  TICKET_CREATE: 1n << 0n,
  TICKET_VIEW_ALL: 1n << 1n,
  TICKET_EDIT_ANY: 1n << 2n,
  TICKET_CHANGE_STATUS_ANY: 1n << 3n,
  TICKET_ASSIGN: 1n << 4n,
  TICKET_DELETE: 1n << 5n,
  COMMENT_DELETE_ANY: 1n << 6n,
  USER_VIEW_ALL: 1n << 7n,
  USER_CREATE: 1n << 8n,
  USER_UPDATE: 1n << 9n,
  USER_DELETE: 1n << 10n,
  USER_MANAGE_PERMISSIONS: 1n << 11n
} as const;

export type PermissionKey = keyof typeof Permission;
export const PERMISSION_KEYS = Object.keys(Permission) as PermissionKey[];

const ALL_BITS = Object.values(Permission).reduce((mask, bit) => mask | bit, 0n);

export class InvalidPermissionsError extends AppError {
  constructor() {
    super("VALIDATION", "err-permissions-400", "Valeur de permissions invalide.");
  }
}

export class PermissionSet {
  static readonly NONE = new PermissionSet(0n);
  static readonly ALL = new PermissionSet(ALL_BITS);

  private constructor(private readonly bits: bigint) {}

  static of(...permissions: bigint[]): PermissionSet {
    return new PermissionSet(permissions.reduce((mask, p) => mask | p, 0n));
  }

  static fromBits(bits: bigint): PermissionSet {
    if (bits < 0n || (bits & ~ALL_BITS) !== 0n) throw new InvalidPermissionsError();
    return new PermissionSet(bits);
  }

  static parse(text: string): PermissionSet {
    if (!/^\d{1,19}$/.test(text)) throw new InvalidPermissionsError();
    return PermissionSet.fromBits(BigInt(text));
  }

  static fromStored(bits: bigint): PermissionSet {
    return new PermissionSet(bits & ALL_BITS);
  }

  has(permission: bigint): boolean {
    return (this.bits & permission) === permission;
  }

  hasAny(...permissions: bigint[]): boolean {
    return permissions.some((p) => this.has(p));
  }

  with(permission: bigint): PermissionSet {
    return new PermissionSet(this.bits | permission);
  }

  without(permission: bigint): PermissionSet {
    return new PermissionSet(this.bits & ~permission);
  }

  isSubsetOf(other: PermissionSet): boolean {
    return (this.bits & ~other.bits) === 0n;
  }

  equals(other: PermissionSet): boolean {
    return this.bits === other.bits;
  }

  keys(): PermissionKey[] {
    return PERMISSION_KEYS.filter((key) => this.has(Permission[key]));
  }

  toString(): string {
    return this.bits.toString();
  }

  toBigInt(): bigint {
    return this.bits;
  }
}
