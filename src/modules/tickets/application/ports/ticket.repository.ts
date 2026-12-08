import type { Ticket, TicketChanges } from "../../domain/ticket.entity";
import type { TicketCategory, TicketPriority, TicketStatus } from "../../domain/ticket.types";

export interface NewTicket {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
  creatorId: string;
  assignedToId?: string | null;
}

export interface TicketSearchCriteria {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  visibleTo?: string;
  page: number;
  limit: number;
}

export interface TicketPage {
  items: Ticket[];
  total: number;
}

export interface TicketRepository {
  create(data: NewTicket): Promise<Ticket>;
  findById(id: string): Promise<Ticket | null>;
  findAll(filter?: { visibleTo?: string }): Promise<Ticket[]>;
  search(criteria: TicketSearchCriteria): Promise<TicketPage>;
  findAssignedTo(userId: string): Promise<Ticket[]>;
  update(id: string, changes: TicketChanges): Promise<Ticket | null>;
  delete(id: string): Promise<boolean>;
  unassignFrom(userId: string): Promise<void>;
}
