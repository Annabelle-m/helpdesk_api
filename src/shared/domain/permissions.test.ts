import { describe, expect, it } from "vitest";
import { InvalidPermissionsError, Permission, PermissionSet } from "./permissions";
import { assertCan, can, type Actor } from "./actor";
import { permissionsForRole } from "./role-permissions";
import { InsufficientPermissionsError } from "./errors/insufficient-permissions.error";

describe("PermissionSet (bitmask)", () => {
  it("chaque permission occupe un bit unique", () => {
    const bits = Object.values(Permission);
    expect(new Set(bits).size).toBe(bits.length);
    for (const bit of bits) expect(bit & (bit - 1n)).toBe(0n);
  });

  it("with / without / has", () => {
    const set = PermissionSet.NONE.with(Permission.TICKET_ASSIGN);
    expect(set.has(Permission.TICKET_ASSIGN)).toBe(true);
    expect(set.has(Permission.TICKET_DELETE)).toBe(false);
    expect(set.without(Permission.TICKET_ASSIGN).equals(PermissionSet.NONE)).toBe(true);
  });

  it("isSubsetOf sert à l'anti-escalade", () => {
    const small = PermissionSet.of(Permission.TICKET_CREATE);
    expect(small.isSubsetOf(PermissionSet.ALL)).toBe(true);
    expect(PermissionSet.ALL.isSubsetOf(small)).toBe(false);
  });

  it("parse accepte une chaîne décimale valide et round-trip", () => {
    const set = PermissionSet.of(Permission.TICKET_CREATE, Permission.USER_DELETE);
    expect(PermissionSet.parse(set.toString()).equals(set)).toBe(true);
    expect(set.keys()).toEqual(["TICKET_CREATE", "USER_DELETE"]);
  });

  it.each(["abc", "-1", "", "99999999999999999999", String(1 << 20)])("parse rejette %j", (text) => {
    expect(() => PermissionSet.parse(text)).toThrow(InvalidPermissionsError);
  });

  it("fromStored ignore les bits inconnus", () => {
    expect(PermissionSet.fromStored(PermissionSet.ALL.toBigInt() | (1n << 40n)).equals(PermissionSet.ALL)).toBe(true);
  });
});

describe("rôles et assertCan", () => {
  const user: Actor = { id: "u", role: "USER", permissions: permissionsForRole("USER") };
  const admin: Actor = { id: "a", role: "ADMIN", permissions: permissionsForRole("ADMIN") };

  it("USER ne peut que créer des tickets, ADMIN peut tout", () => {
    expect(can(user, Permission.TICKET_CREATE)).toBe(true);
    expect(can(user, Permission.TICKET_DELETE)).toBe(false);
    expect(can(admin, Permission.USER_MANAGE_PERMISSIONS)).toBe(true);
  });

  it("assertCan lève une erreur FORBIDDEN", () => {
    expect(() => assertCan(user, Permission.TICKET_DELETE)).toThrow(InsufficientPermissionsError);
    expect(() => assertCan(admin, Permission.TICKET_DELETE)).not.toThrow();
  });
});
