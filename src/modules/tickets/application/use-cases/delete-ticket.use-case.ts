import { assertCan, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { CommentRepository } from "../../../comments/application/ports/comment.repository";
import type { HistoryRepository } from "../../../histories/application/ports/history.repository";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketAccessService } from "../services/ticket-access.service";
import type { TicketDeletedEvent } from "../events/ticket.events";

export interface DeleteTicketInput {
  ticketId: string;
  actor: Actor;
}

export class DeleteTicketUseCase implements UseCase<DeleteTicketInput, void> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly comments: CommentRepository,
    private readonly histories: HistoryRepository,
    private readonly ticketAccess: TicketAccessService,
    private readonly events: EventPublisher
  ) {}

  async execute({ ticketId, actor }: DeleteTicketInput): Promise<void> {
    assertCan(actor, Permission.TICKET_DELETE);

    await this.ticketAccess.getTicket(ticketId);

    await this.comments.deleteByTicketId(ticketId);
    await this.histories.deleteByTicketId(ticketId);
    await this.tickets.delete(ticketId);

    this.events.publish({
      name: "ticket.deleted",
      payload: { ticketId, userId: actor.id }
    } satisfies TicketDeletedEvent);
  }
}
