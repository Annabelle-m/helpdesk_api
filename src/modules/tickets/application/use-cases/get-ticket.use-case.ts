import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { TicketAccessService } from "../services/ticket-access.service";
import type { TicketViewAssembler } from "../services/ticket-view-assembler.service";
import type { TicketViewDTO } from "../dtos/ticket.dto";

export interface GetTicketInput {
  ticketId: string;
  actor: Actor;
}

export class GetTicketUseCase implements UseCase<GetTicketInput, TicketViewDTO> {
  constructor(
    private readonly ticketAccess: TicketAccessService,
    private readonly view: TicketViewAssembler
  ) {}

  async execute({ ticketId, actor }: GetTicketInput): Promise<TicketViewDTO> {
    return this.view.one(await this.ticketAccess.getAccessibleTicket(ticketId, actor));
  }
}
