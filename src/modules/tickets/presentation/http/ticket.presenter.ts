import type { TicketViewDTO } from "../../application/dtos/ticket.dto";

export class TicketPresenter {
  static toHTTP(ticket: TicketViewDTO) {
    return {
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      priority: ticket.priority,
      category: ticket.category,
      status: ticket.status,
      creatorId: ticket.creatorId,
      assignedToId: ticket.assignedToId,
      assignedToName: ticket.assignedToName,
      createdAt: ticket.createdAt.toISOString(),
      updatedAt: ticket.updatedAt.toISOString(),
      resolvedAt: ticket.resolvedAt ? ticket.resolvedAt.toISOString() : null
    };
  }
}
