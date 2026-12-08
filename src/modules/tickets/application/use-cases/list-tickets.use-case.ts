import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import { visibilityScopeFor } from "../../domain/ticket-visibility";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import type { TicketViewDTO } from "../dtos/ticket.dto";

export interface ListTicketsInput {
  actor: Actor;
}

export class ListTicketsUseCase implements UseCase<ListTicketsInput, TicketViewDTO[]> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ actor }: ListTicketsInput): Promise<TicketViewDTO[]> {
    const tickets = await this.tickets.findAll({ visibleTo: visibilityScopeFor(actor) });

    return this.view.many(tickets);
  }
}
