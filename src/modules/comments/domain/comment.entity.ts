import { can, type Actor } from "../../../shared/domain/actor";
import { Permission } from "../../../shared/domain/permissions";

export interface CommentProps {
  id: string;
  content: string;
  ticketId: string;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Comment extends Readonly<CommentProps> {}

export class Comment {
  constructor(props: CommentProps) {
    Object.assign(this, props);
  }

  canBeEditedBy(actor: Actor): boolean {
    return this.creatorId === actor.id;
  }

  canBeDeletedBy(actor: Actor): boolean {
    return this.creatorId === actor.id || can(actor, Permission.COMMENT_DELETE_ANY);
  }
}
