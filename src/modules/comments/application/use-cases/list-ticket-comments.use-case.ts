import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { TicketAccessService } from "../../../tickets/application/services/ticket-access.service";
import type { CommentRepository } from "../ports/comment.repository";
import { toCommentDTO, type CommentDTO } from "../dtos/comment.dto";

export interface ListTicketCommentsInput {
  ticketId: string;
  actor: Actor;
}

export class ListTicketCommentsUseCase implements UseCase<ListTicketCommentsInput, CommentDTO[]> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly ticketAccess: TicketAccessService
  ) {}

  async execute({ ticketId, actor }: ListTicketCommentsInput): Promise<CommentDTO[]> {
    await this.ticketAccess.getAccessibleTicket(ticketId, actor);

    return (await this.comments.findByTicketId(ticketId)).map(toCommentDTO);
  }
}
