import { Comment } from "../../domain/comment.entity";
import type { CommentOrmEntity } from "./comment.orm-entity";

export const toDomainComment = (orm: CommentOrmEntity): Comment =>
  new Comment({
    id: orm.id,
    content: orm.content,
    ticketId: orm.ticketId,
    creatorId: orm.creatorId,
    createdAt: orm.createdAt,
    updatedAt: orm.updatedAt
  });
