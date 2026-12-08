import type { Can } from "./permissions";
import type { User } from "./user";

export interface Comment {
  id: string;
  ticketId: string;
  creatorId: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
}

export const canDeleteComment = (c: Comment, u: User, can: Can) =>
  can("COMMENT_DELETE_ANY") || c.creatorId === u.id;
