import { can, type Actor } from "../../../shared/domain/actor";
import { Permission } from "../../../shared/domain/permissions";

export const visibilityScopeFor = (actor: Actor): string | undefined =>
  can(actor, Permission.TICKET_VIEW_ALL) ? undefined : actor.id;
