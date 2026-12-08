import type { Comment } from "../../domain/comment.entity";

export interface CommentDTO {
  id: string;
  content: string;
  ticketId: string;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export const toCommentDTO = (comment: Comment): CommentDTO => ({
  id: comment.id,
  content: comment.content,
  ticketId: comment.ticketId,
  creatorId: comment.creatorId,
  createdAt: comment.createdAt,
  updatedAt: comment.updatedAt
});
