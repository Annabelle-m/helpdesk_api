import { Ticket } from "../../domain/ticket.entity";
import type { TicketOrmEntity } from "./ticket.orm-entity";

export const toDomainTicket = (orm: TicketOrmEntity): Ticket =>
  new Ticket({
    id: orm.id,
    title: orm.title,
    description: orm.description,
    priority: orm.priority,
    category: orm.category,
    status: orm.status,
    creatorId: orm.creatorId,
    assignedToId: orm.assignedToId ?? null,
    createdAt: orm.createdAt,
    updatedAt: orm.updatedAt,
    resolvedAt: orm.resolvedAt ?? null
  });
