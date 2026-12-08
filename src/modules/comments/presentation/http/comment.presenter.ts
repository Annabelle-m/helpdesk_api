import type { CommentDTO } from "../../application/dtos/comment.dto";

export class CommentPresenter {
  static toHTTP(comment: CommentDTO) {
    return {
      id: comment.id,
      content: comment.content,
      ticketId: comment.ticketId,
      creatorId: comment.creatorId,
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString()
    };
  }
}
