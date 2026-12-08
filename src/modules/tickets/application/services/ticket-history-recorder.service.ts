import type { HistoryAction } from "../../../histories/domain/history.entity";
import type { HistoryRepository } from "../../../histories/application/ports/history.repository";
import type { Ticket, TicketChanges } from "../../domain/ticket.entity";

export class TicketHistoryRecorder {
  constructor(private readonly histories: HistoryRepository) {}

  async recordChanges(
    ticket: Ticket,
    changes: TicketChanges,
    userId: string,
    action: HistoryAction
  ): Promise<void> {
    const { previous, next } = ticket.diff(changes);

    if (Object.keys(next).length === 0) {
      return;
    }

    await this.histories.create({
      ticketId: ticket.id,
      userId,
      action,
      previousData: previous,
      newData: next
    });
  }
}
