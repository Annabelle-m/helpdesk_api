import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import { CommentForbiddenError, CommentNotFoundError } from "../../domain/comment.errors";
import type { CommentRepository } from "../ports/comment.repository";

export interface DeleteCommentInput {
  commentId: string;
  actor: Actor;
}

export class DeleteCommentUseCase implements UseCase<DeleteCommentInput, void> {
  constructor(private readonly comments: CommentRepository) {}

  async execute({ commentId, actor }: DeleteCommentInput): Promise<void> {
    const comment = await this.comments.findById(commentId);

    if (!comment) {
      throw new CommentNotFoundError();
    }

    if (!comment.canBeDeletedBy(actor)) {
      throw new CommentForbiddenError();
    }

    await this.comments.delete(commentId);
  }
}
