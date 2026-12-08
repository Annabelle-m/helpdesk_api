import { z } from "zod";
import { USER_ROLES } from "../../../../shared/domain/actor";

const name = z.string().trim()
  .min(2, "Le nom doit contenir au moins 2 caractères")
  .max(100, "Le nom ne doit pas dépasser 100 caractères");

const email = z.email("L'adresse email est invalide")
  .max(150, "L'adresse email est trop longue");

export const PASSWORD_POLICY_MESSAGE =
  "Le mot de passe doit contenir au moins 8 caractères, dont une minuscule, une majuscule, un chiffre et un caractère spécial";

export const passwordRule = z.string()
  .min(8, PASSWORD_POLICY_MESSAGE)
  .max(72, "Le mot de passe ne doit pas dépasser 72 caractères")
  .regex(/\p{Ll}/u, "Le mot de passe doit contenir au moins une minuscule")
  .regex(/\p{Lu}/u, "Le mot de passe doit contenir au moins une majuscule")
  .regex(/\p{N}/u, "Le mot de passe doit contenir au moins un chiffre")
  .regex(/[^\p{L}\p{N}\s]/u, "Le mot de passe doit contenir au moins un caractère spécial");

const permissionsText = z.string().regex(/^\d{1,19}$/, "Permissions invalides");

export const createUserSchema = z.object({
  name,
  email,
  password: passwordRule,
  role: z.enum(USER_ROLES).optional(),
  permissions: permissionsText.nullish(),
  active: z.boolean().optional()
});

export const updateUserSchema = z
  .object({
    name: name.optional(),
    email: email.optional(),
    role: z.enum(USER_ROLES).optional(),
    permissions: permissionsText.nullable().optional(),
    active: z.boolean().optional()
  })
  .refine((data) => Object.keys(data).length > 0, { message: "Au moins un champ doit être fourni." });

export type CreateUserBody = z.infer<typeof createUserSchema>;
export type UpdateUserBody = z.infer<typeof updateUserSchema>;
