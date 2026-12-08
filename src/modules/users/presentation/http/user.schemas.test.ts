import { describe, expect, it } from "vitest";
import { passwordRule } from "./user.schemas";

describe("passwordRule", () => {
  it.each(["Abcdef1!", "Motdepasse#1", "Été-Chaud é!A2"])("accepte %j", (pw) => {
    expect(passwordRule.safeParse(pw).success).toBe(true);
  });

  it.each([
    ["Ab1!", "trop court"],
    ["ABCDEFG!", "sans minuscule"],
    ["abcdefg!", "sans majuscule"],
    ["Abcdefgh1", "sans caractère spécial"],
    ["Abcdefgh!", "sans chiffre"],
    ["Abcdefg 1", "espace seul ≠ spécial"]
  ])("refuse %j (%s)", (pw) => {
    expect(passwordRule.safeParse(pw).success).toBe(false);
  });

  it("refuse plus de 72 caractères", () => {
    expect(passwordRule.safeParse("Aa!" + "x".repeat(70)).success).toBe(false);
  });
});
