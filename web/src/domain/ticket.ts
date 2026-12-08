import type { Can } from "./permissions";
import type { User } from "./user";

export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const TICKET_CATEGORIES = ["TECHNICAL", "BILLING", "ACCOUNT", "OTHER"] as const;

export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export interface Ticket {
  id: string;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  creatorId: string;
  assignedToId: string | null;
  assignedToName: string | null;
  createdAt: Date;
  updatedAt: Date;
  resolvedAt: Date | null;
}

export const canEditTicketContent = (t: Ticket, u: User, can: Can) => can("TICKET_EDIT_ANY") || t.creatorId === u.id;
export const canChangeTicketStatus = (t: Ticket, u: User, can: Can) => can("TICKET_CHANGE_STATUS_ANY") || t.assignedToId === u.id;
export const canAssignTicket = (can: Can) => can("TICKET_ASSIGN");
export const canDeleteTicket = (can: Can) => can("TICKET_DELETE");
