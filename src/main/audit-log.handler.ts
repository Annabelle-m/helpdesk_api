import type { Logger } from "../shared/application/ports/logger.port";
import type { ApplicationEvent } from "../shared/application/ports/event-publisher.port";

/** Journal d'audit : une ligne structurée par événement métier (qui / quoi / sur quoi). */
export const AUDITED_EVENTS = [
  "ticket.created", "ticket.updated", "ticket.assigned", "ticket.deleted", "comment.created",
  "user.created", "user.registered", "user.activated", "user.deactivated", "user.deleted",
  "auth.password-reset-requested", "auth.password-reset-completed"
] as const;

export const describeEvent = (event: ApplicationEvent): Record<string, unknown> => {
  const p = (event.payload ?? {}) as Record<string, any>;
  return {
    event: event.name,
    actorId: p.userId ?? p.byId ?? p.createdById,
    ticketId: p.ticketId ?? p.ticket?.id,
    commentId: p.comment?.id,
    userId: p.user?.id ?? (event.name.startsWith("user.") ? p.userId : undefined),
    assignedToId: p.assignedToId
  };
};

export const auditLogHandler = (logger: Logger) => (event: ApplicationEvent) => {
  const entry = describeEvent(event);
  logger.info(`audit ${event.name}`, Object.fromEntries(Object.entries(entry).filter(([, v]) => v !== undefined)));
};
