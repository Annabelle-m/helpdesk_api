import type { Comment } from "../../domain/comment.entity";

export interface NewComment {
  content: string;
  ticketId: string;
  creatorId: string;
}

export interface CommentRepository {
  create(data: NewComment): Promise<Comment>;
  findById(id: string): Promise<Comment | null>;
  findByTicketId(ticketId: string): Promise<Comment[]>;
  updateContent(id: string, content: string): Promise<Comment | null>;
  delete(id: string): Promise<boolean>;
  deleteByTicketId(ticketId: string): Promise<void>;
}
