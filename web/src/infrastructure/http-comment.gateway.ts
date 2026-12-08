import type { CommentGateway } from "../application/ports/comment.gateway";
import type { Comment } from "../domain/comment";
import type { HttpClient } from "./http-client";

type CommentJson = Omit<Comment, "createdAt" | "updatedAt"> & { createdAt: string; updatedAt: string };

const toComment = (c: CommentJson): Comment => ({
  ...c,
  createdAt: new Date(c.createdAt),
  updatedAt: new Date(c.updatedAt)
});

export class HttpCommentGateway implements CommentGateway {
  constructor(private http: HttpClient) {}

  async list(ticketId: string): Promise<Comment[]> {
    return (await this.http.get<CommentJson[]>(`/tickets/${ticketId}/comments`)).data.map(toComment);
  }

  async add(ticketId: string, content: string): Promise<Comment> {
    return toComment((await this.http.post<CommentJson>(`/tickets/${ticketId}/comments`, { content })).data);
  }

  async remove(commentId: string): Promise<void> {
    await this.http.delete(`/comments/${commentId}`);
  }
}
