import type { Comment } from "../../domain/comment";
import type { CommentGateway } from "../ports/comment.gateway";

export class ListCommentsUseCase {
  constructor(private comments: CommentGateway) {}
  execute(ticketId: string): Promise<Comment[]> { return this.comments.list(ticketId); }
}

export class AddCommentUseCase {
  constructor(private comments: CommentGateway) {}
  execute(ticketId: string, content: string): Promise<Comment> { return this.comments.add(ticketId, content); }
}

export class DeleteCommentUseCase {
  constructor(private comments: CommentGateway) {}
  execute(commentId: string): Promise<void> { return this.comments.remove(commentId); }
}
