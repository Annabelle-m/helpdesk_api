import type { ApplicationEvent } from "../../../../shared/application/ports/event-publisher.port";
import type { TicketChanges } from "../../domain/ticket.entity";
import type { TicketDTO } from "../dtos/ticket.dto";

export type TicketCreatedEvent = ApplicationEvent<
  "ticket.created",
  { ticket: TicketDTO; userId: string }
>;

export type TicketUpdatedEvent = ApplicationEvent<
  "ticket.updated",
  { previousTicket: TicketDTO; ticket: TicketDTO; changes: TicketChanges; userId: string }
>;

export type TicketAssignedEvent = ApplicationEvent<
  "ticket.assigned",
  { previousTicket: TicketDTO; ticket: TicketDTO; assignedToId: string | null; userId: string }
>;

export type TicketDeletedEvent = ApplicationEvent<
  "ticket.deleted",
  { ticketId: string; userId: string }
>;
