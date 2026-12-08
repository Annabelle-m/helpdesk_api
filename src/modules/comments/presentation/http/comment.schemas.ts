import { z } from "zod";

const content = z
  .string()
  .trim()
  .min(1, "Le commentaire ne peut pas être vide")
  .max(255, "Le commentaire ne doit pas dépasser 255 caractères");

export const createCommentSchema = z.object({ content });
export const updateCommentSchema = z.object({ content });

export type CreateCommentBody = z.infer<typeof createCommentSchema>;
export type UpdateCommentBody = z.infer<typeof updateCommentSchema>;
