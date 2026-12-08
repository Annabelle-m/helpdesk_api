import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { HistoryRepository } from "../../../histories/application/ports/history.repository";
import type { TicketAccessService } from "../../../tickets/application/services/ticket-access.service";
import type { CommentRepository } from "../ports/comment.repository";
import { toCommentDTO, type CommentDTO } from "../dtos/comment.dto";
import type { CommentCreatedEvent } from "../events/comment.events";

export interface CreateCommentInput {
  ticketId: string;
  content: string;
  actor: Actor;
}

export class CreateCommentUseCase implements UseCase<CreateCommentInput, CommentDTO> {
  constructor(
    private readonly comments: CommentRepository,
    private readonly ticketAccess: TicketAccessService,
    private readonly histories: HistoryRepository,
    private readonly events: EventPublisher
  ) {}

  async execute({ ticketId, content, actor }: CreateCommentInput): Promise<CommentDTO> {
    await this.ticketAccess.getAccessibleTicket(ticketId, actor);

    const comment = toCommentDTO(await this.comments.create({ content, ticketId, creatorId: actor.id }));

    await this.histories.create({
      ticketId,
      userId: actor.id,
      action: "COMMENT_ADDED",
      previousData: null,
      newData: { commentId: comment.id, content: comment.content }
    });

    this.events.publish({
      name: "comment.created",
      payload: { comment, ticketId, userId: actor.id }
    } satisfies CommentCreatedEvent);

    return comment;
  }
}
