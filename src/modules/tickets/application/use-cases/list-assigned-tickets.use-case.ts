import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import type { TicketViewDTO } from "../dtos/ticket.dto";

export interface ListAssignedTicketsInput {
  actor: Actor;
}

export class ListAssignedTicketsUseCase implements UseCase<ListAssignedTicketsInput, TicketViewDTO[]> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ actor }: ListAssignedTicketsInput): Promise<TicketViewDTO[]> {
    return this.view.many(await this.tickets.findAssignedTo(actor.id));
  }
}
