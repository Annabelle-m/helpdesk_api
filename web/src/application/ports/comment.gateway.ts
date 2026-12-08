import type { Comment } from "../../domain/comment";

export interface CommentGateway {
  list(ticketId: string): Promise<Comment[]>;
  add(ticketId: string, content: string): Promise<Comment>;
  remove(commentId: string): Promise<void>;
}
