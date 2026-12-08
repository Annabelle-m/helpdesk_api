import { assertCan, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { AssignedUserNotFoundError } from "../../domain/ticket.errors";
import type { HistoryRepository } from "../../../histories/application/ports/history.repository";
import type { TicketCategory, TicketPriority } from "../../domain/ticket.types";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import { toTicketDTO, type TicketViewDTO } from "../dtos/ticket.dto";
import type { TicketCreatedEvent } from "../events/ticket.events";

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
  assignedToId?: string | null;
  actor: Actor;
}

export class CreateTicketUseCase implements UseCase<CreateTicketInput, TicketViewDTO> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly users: UserRepository,
    private readonly histories: HistoryRepository,
    private readonly events: EventPublisher,
    private readonly view: TicketViewAssembler
  ) {}

  async execute(input: CreateTicketInput): Promise<TicketViewDTO> {
    const { actor, ...content } = input;
    const creatorId = actor.id;

    assertCan(actor, Permission.TICKET_CREATE);

    if (content.assignedToId) {
      assertCan(actor, Permission.TICKET_ASSIGN);

      if (!(await this.users.findById(content.assignedToId))) {
        throw new AssignedUserNotFoundError();
      }
    }

    const ticket = await this.tickets.create({ ...content, creatorId });

    await this.histories.create({
      ticketId: ticket.id,
      userId: creatorId,
      action: "TICKET_CREATED",
      previousData: null,
      newData: { ...content }
    });

    const dto = toTicketDTO(ticket);

    this.events.publish({
      name: "ticket.created",
      payload: { ticket: dto, userId: creatorId }
    } satisfies TicketCreatedEvent);

    return this.view.one(ticket);
  }
}
