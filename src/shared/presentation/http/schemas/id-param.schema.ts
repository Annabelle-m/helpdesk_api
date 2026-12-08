import { z } from "zod";

export const idParamSchema = z.object({
  id: z.uuid("Identifiant invalide.")
});

export const ticketIdParamSchema = z.object({
  ticketId: z.uuid("Identifiant de ticket invalide.")
});
