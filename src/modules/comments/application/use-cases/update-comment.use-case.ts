import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import { CommentForbiddenError, CommentNotFoundError } from "../../domain/comment.errors";
import type { CommentRepository } from "../ports/comment.repository";
import { toCommentDTO, type CommentDTO } from "../dtos/comment.dto";

export interface UpdateCommentInput {
  commentId: string;
  content: string;
  actor: Actor;
}

export class UpdateCommentUseCase implements UseCase<UpdateCommentInput, CommentDTO> {
  constructor(private readonly comments: CommentRepository) {}

  async execute({ commentId, content, actor }: UpdateCommentInput): Promise<CommentDTO> {
    const comment = await this.comments.findById(commentId);

    if (!comment) {
      throw new CommentNotFoundError();
    }

    if (!comment.canBeEditedBy(actor)) {
      throw new CommentForbiddenError();
    }

    const updated = await this.comments.updateContent(commentId, content);

    if (!updated) {
      throw new CommentNotFoundError();
    }

    return toCommentDTO(updated);
  }
}
