import { z } from "zod";
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from "../../domain/ticket.types";

export const createTicketSchema = z.object({
  title: z.string().min(3, "Le titre est trop court"),
  description: z.string().min(10, "La description est trop courte"),
  priority: z.enum(TICKET_PRIORITIES),
  category: z.enum(TICKET_CATEGORIES),
  assignedToId: z.uuid("Identifiant utilisateur invalide.").nullish()
});

export const updateTicketSchema = z
  .object({
    title: z.string().min(3).max(100).optional(),
    description: z.string().min(10).optional(),
    priority: z.enum(TICKET_PRIORITIES).optional(),
    category: z.enum(TICKET_CATEGORIES).optional(),
    status: z.enum(TICKET_STATUSES).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "Au moins un champ doit être fourni."
  });

export const assignTicketSchema = z.object({
  assignedToId: z.uuid("Identifiant utilisateur invalide.").nullable()
});

export const searchTicketsSchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  category: z.enum(TICKET_CATEGORIES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10)
});

export type CreateTicketBody = z.infer<typeof createTicketSchema>;
export type UpdateTicketBody = z.infer<typeof updateTicketSchema>;
export type AssignTicketBody = z.infer<typeof assignTicketSchema>;
export type SearchTicketsQuery = z.infer<typeof searchTicketsSchema>;
