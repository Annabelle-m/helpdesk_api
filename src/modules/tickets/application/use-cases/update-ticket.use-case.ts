import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { TicketChanges } from "../../domain/ticket.entity";
import { TicketForbiddenError, TicketNotFoundError } from "../../domain/ticket.errors";
import type { TicketCategory, TicketPriority, TicketStatus } from "../../domain/ticket.types";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketAccessService } from "../services/ticket-access.service";
import type { TicketHistoryRecorder } from "../services/ticket-history-recorder.service";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import { toTicketDTO, type TicketViewDTO } from "../dtos/ticket.dto";
import type { TicketUpdatedEvent } from "../events/ticket.events";

export interface UpdateTicketInput {
  ticketId: string;
  data: {
    title?: string;
    description?: string;
    priority?: TicketPriority;
    category?: TicketCategory;
    status?: TicketStatus;
  };
  actor: Actor;
}

export class UpdateTicketUseCase implements UseCase<UpdateTicketInput, TicketViewDTO> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly ticketAccess: TicketAccessService,
    private readonly historyRecorder: TicketHistoryRecorder,
    private readonly events: EventPublisher,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ ticketId, data, actor }: UpdateTicketInput): Promise<TicketViewDTO> {
    const ticket = await this.ticketAccess.getTicket(ticketId);

    const { status, ...content } = data;

    if (Object.keys(content).length > 0 && !ticket.canEditContent(actor)) {
      throw new TicketForbiddenError();
    }

    if (status !== undefined && !ticket.canChangeStatus(actor)) {
      throw new TicketForbiddenError();
    }

    const changes: TicketChanges = { ...content };

    if (status !== undefined) {
      changes.status = status;
      changes.resolvedAt = ticket.resolvedAtFor(status);
    }

    const updated = await this.tickets.update(ticketId, changes);

    if (!updated) {
      throw new TicketNotFoundError();
    }

    await this.historyRecorder.recordChanges(ticket, changes, actor.id, "TICKET_UPDATED");

    this.events.publish({
      name: "ticket.updated",
      payload: {
        previousTicket: toTicketDTO(ticket),
        ticket: toTicketDTO(updated),
        changes,
        userId: actor.id
      }
    } satisfies TicketUpdatedEvent);

    return this.view.one(updated);
  }
}
