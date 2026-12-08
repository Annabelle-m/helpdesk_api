import type { UserDeletedEvent } from "../../../users/application/events/user.events";
import type { TicketRepository } from "../ports/ticket.repository";

export class ReleaseTicketsOnUserDeleted {
  constructor(private readonly tickets: TicketRepository) {}

  async handle({ payload: { userId } }: UserDeletedEvent): Promise<void> {
    await this.tickets.unassignFrom(userId);
  }
}
