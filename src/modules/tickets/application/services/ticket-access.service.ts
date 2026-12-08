import type { Actor } from "../../../../shared/domain/actor";
import type { Ticket } from "../../domain/ticket.entity";
import { TicketForbiddenError, TicketNotFoundError } from "../../domain/ticket.errors";
import type { TicketRepository } from "../ports/ticket.repository";

export class TicketAccessService {
  constructor(private readonly tickets: TicketRepository) {}

  async getTicket(id: string): Promise<Ticket> {
    const ticket = await this.tickets.findById(id);

    if (!ticket) {
      throw new TicketNotFoundError();
    }

    return ticket;
  }

  async getAccessibleTicket(id: string, actor: Actor): Promise<Ticket> {
    const ticket = await this.getTicket(id);

    if (!ticket.canBeAccessedBy(actor)) {
      throw new TicketForbiddenError();
    }

    return ticket;
  }
}
