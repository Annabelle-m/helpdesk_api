import { assertCan, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { AssignedUserNotFoundError, TicketNotFoundError } from "../../domain/ticket.errors";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketAccessService } from "../services/ticket-access.service";
import type { TicketHistoryRecorder } from "../services/ticket-history-recorder.service";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import { toTicketDTO, type TicketViewDTO } from "../dtos/ticket.dto";
import type { TicketAssignedEvent } from "../events/ticket.events";

export interface AssignTicketInput {
  ticketId: string;
  assignedToId: string | null;
  actor: Actor;
}

export class AssignTicketUseCase implements UseCase<AssignTicketInput, TicketViewDTO> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly users: UserRepository,
    private readonly ticketAccess: TicketAccessService,
    private readonly historyRecorder: TicketHistoryRecorder,
    private readonly events: EventPublisher,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ ticketId, assignedToId, actor }: AssignTicketInput): Promise<TicketViewDTO> {
    assertCan(actor, Permission.TICKET_ASSIGN);

    const ticket = await this.ticketAccess.getTicket(ticketId);

    if (assignedToId !== null && !(await this.users.findById(assignedToId))) {
      throw new AssignedUserNotFoundError();
    }

    const updated = await this.tickets.update(ticketId, { assignedToId });

    if (!updated) {
      throw new TicketNotFoundError();
    }

    await this.historyRecorder.recordChanges(ticket, { assignedToId }, actor.id, "TICKET_ASSIGNED");

    this.events.publish({
      name: "ticket.assigned",
      payload: {
        previousTicket: toTicketDTO(ticket),
        ticket: toTicketDTO(updated),
        assignedToId,
        userId: actor.id
      }
    } satisfies TicketAssignedEvent);

    return this.view.one(updated);
  }
}
