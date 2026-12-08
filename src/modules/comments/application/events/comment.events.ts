import type { ApplicationEvent } from "../../../../shared/application/ports/event-publisher.port";
import type { CommentDTO } from "../dtos/comment.dto";

export type CommentCreatedEvent = ApplicationEvent<
  "comment.created",
  { comment: CommentDTO; ticketId: string; userId: string }
>;
