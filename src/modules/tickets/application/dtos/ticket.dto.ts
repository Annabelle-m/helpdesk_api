import type { Ticket } from "../../domain/ticket.entity";
import type { TicketCategory, TicketPriority, TicketStatus } from "../../domain/ticket.types";

export interface TicketDTO {
  id: string;
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
  status: TicketStatus;
  creatorId: string;
  assignedToId: string | null;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
}

export const toTicketDTO = (ticket: Ticket): TicketDTO => ({
  id: ticket.id,
  title: ticket.title,
  description: ticket.description,
  priority: ticket.priority,
  category: ticket.category,
  status: ticket.status,
  creatorId: ticket.creatorId,
  assignedToId: ticket.assignedToId,
  createdAt: ticket.createdAt,
  updatedAt: ticket.updatedAt,
  resolvedAt: ticket.resolvedAt
});

export interface TicketViewDTO extends TicketDTO {
  assignedToName: string | null;
}
