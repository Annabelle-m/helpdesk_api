import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { PaginatedResult } from "../../../../shared/application/pagination";
import { visibilityScopeFor } from "../../domain/ticket-visibility";
import type { TicketCategory, TicketPriority, TicketStatus } from "../../domain/ticket.types";
import type { TicketRepository } from "../ports/ticket.repository";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import type { TicketViewDTO } from "../dtos/ticket.dto";

export interface SearchTicketsInput {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  page: number;
  limit: number;
  actor: Actor;
}

export class SearchTicketsUseCase implements UseCase<SearchTicketsInput, PaginatedResult<TicketViewDTO>> {
  constructor(
    private readonly tickets: TicketRepository,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ actor, ...filters }: SearchTicketsInput): Promise<PaginatedResult<TicketViewDTO>> {
    const { items, total } = await this.tickets.search({
      ...filters,
      visibleTo: visibilityScopeFor(actor)
    });

    return {
      items: await this.view.many(items),
      total,
      page: filters.page,
      limit: filters.limit,
      totalPages: Math.ceil(total / filters.limit)
    };
  }
}
