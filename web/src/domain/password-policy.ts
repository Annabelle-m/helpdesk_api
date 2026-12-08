/** Règle de mot de passe (miroir de `passwordRule` côté API). */
export const PASSWORD_HINT = "8 caractères minimum, avec minuscule, majuscule, chiffre et caractère spécial";

export const PASSWORD_PATTERN = "(?=.*\\p{Ll})(?=.*\\p{Lu})(?=.*\\p{N})(?=.*[^\\p{L}\\p{N}\\s]).{8,72}";

export const PASSWORD_RULES: { label: string; test: (value: string) => boolean }[] = [
  { label: "8 caractères", test: (v) => v.length >= 8 },
  { label: "une minuscule", test: (v) => /\p{Ll}/u.test(v) },
  { label: "une majuscule", test: (v) => /\p{Lu}/u.test(v) },
  { label: "un chiffre", test: (v) => /\p{N}/u.test(v) },
  { label: "un caractère spécial", test: (v) => /[^\p{L}\p{N}\s]/u.test(v) }
];

export const isStrongPassword = (value: string): boolean => PASSWORD_RULES.every((r) => r.test(value));
