import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { TicketAccessService } from "../../../tickets/application/services/ticket-access.service";
import type { HistoryRepository } from "../ports/history.repository";
import { toHistoryDTO, type HistoryDTO } from "../dtos/history.dto";

export interface ListTicketHistoryInput {
  ticketId: string;
  actor: Actor;
}

export class ListTicketHistoryUseCase implements UseCase<ListTicketHistoryInput, HistoryDTO[]> {
  constructor(
    private readonly ticketAccess: TicketAccessService,
    private readonly histories: HistoryRepository
  ) {}

  async execute({ ticketId, actor }: ListTicketHistoryInput): Promise<HistoryDTO[]> {
    await this.ticketAccess.getAccessibleTicket(ticketId, actor);

    return (await this.histories.findByTicketId(ticketId)).map(toHistoryDTO);
  }
}
