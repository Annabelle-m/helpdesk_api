import { can, type Actor } from "../../../shared/domain/actor";
import { Permission } from "../../../shared/domain/permissions";
import type { TicketCategory, TicketPriority, TicketStatus } from "./ticket.types";

export interface TicketProps {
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

export type TicketChanges = Partial<
  Pick<
    TicketProps,
    "title" | "description" | "priority" | "category" | "status" | "assignedToId" | "resolvedAt"
  >
>;

export interface Ticket extends Readonly<TicketProps> {}

export class Ticket {
  constructor(props: TicketProps) {
    Object.assign(this, props);
  }

  canBeAccessedBy(actor: Actor): boolean {
    return can(actor, Permission.TICKET_VIEW_ALL) || this.creatorId === actor.id || this.assignedToId === actor.id;
  }

  canEditContent(actor: Actor): boolean {
    return can(actor, Permission.TICKET_EDIT_ANY) || this.creatorId === actor.id;
  }

  canChangeStatus(actor: Actor): boolean {
    return can(actor, Permission.TICKET_CHANGE_STATUS_ANY) || this.assignedToId === actor.id;
  }

  resolvedAtFor(status: TicketStatus, now: Date = new Date()): Date | null {
    return status === "RESOLVED" || status === "CLOSED" ? this.resolvedAt ?? now : null;
  }

  diff(changes: TicketChanges): { previous: Record<string, unknown>; next: Record<string, unknown> } {
    const previous: Record<string, unknown> = {};
    const next: Record<string, unknown> = {};

    for (const key of Object.keys(changes) as (keyof TicketChanges)[]) {
      if (this[key] !== changes[key]) {
        previous[key] = this[key];
        next[key] = changes[key];
      }
    }

    return { previous, next };
  }
}
