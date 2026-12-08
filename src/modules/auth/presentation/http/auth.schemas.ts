import { z } from "zod";
import { passwordRule } from "../../../users/presentation/http/user.schemas";

export const loginSchema = z.object({
  email: z.email("L'adresse email est invalide").max(150),
  password: z.string().min(1, "Le mot de passe est obligatoire").max(72)
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Le refresh token est obligatoire")
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Le nom doit contenir au moins 2 caractères").max(100, "Le nom ne doit pas dépasser 100 caractères"),
  email: z.email("L'adresse email est invalide").max(150, "L'adresse email est trop longue"),
  password: passwordRule
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Le mot de passe actuel est obligatoire").max(72),
  newPassword: passwordRule
});

export const forgotPasswordSchema = z.object({
  email: z.email("L'adresse email est invalide").max(150)
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, "Le lien est invalide").max(200),
  newPassword: passwordRule
});

export type LoginBody = z.infer<typeof loginSchema>;
export type RefreshTokenBody = z.infer<typeof refreshTokenSchema>;
