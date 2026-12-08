import { createLogger } from "../shared/infrastructure/logging/pino-logger";
import { AUDITED_EVENTS, auditLogHandler } from "./audit-log.handler";
import type { InMemoryEventBus } from "../shared/infrastructure/events/in-memory-event-bus";
import type {
  TicketAssignedEvent,
  TicketCreatedEvent,
  TicketUpdatedEvent
} from "../modules/tickets/application/events/ticket.events";
import type { AccountNotifier } from "../modules/notifications/application/account-notifier";
import type { PasswordResetCompletedEvent, PasswordResetRequestedEvent } from "../modules/auth/application/events/auth.events";
import type { TicketNotifier } from "../modules/notifications/application/ticket-notifier";
import type {
  UserActivatedEvent, UserCreatedEvent, UserDeactivatedEvent, UserDeletedEvent, UserRegisteredEvent
} from "../modules/users/application/events/user.events";
import type { RevokeSessionsOnUserDeactivated } from "../modules/auth/application/handlers/revoke-sessions-on-user-deactivated.handler";
import type { ReleaseTicketsOnUserDeleted } from "../modules/tickets/application/handlers/release-tickets-on-user-deleted.handler";
import type { CommentCreatedEvent } from "../modules/comments/application/events/comment.events";

const logger = createLogger("events");

const safe = <E>(name: string, handler: (event: E) => Promise<void>) => (event: E) => {
  handler(event).catch((error) => logger.error(`handler ${name} en échec`, { error }));
};

export interface EventHandlers {
  notifier: TicketNotifier;
  accountNotifier: AccountNotifier;
  revokeSessions: RevokeSessionsOnUserDeactivated;
  releaseTickets: ReleaseTicketsOnUserDeleted;
}

export function registerEventListeners(bus: InMemoryEventBus, { notifier, accountNotifier, revokeSessions, releaseTickets }: EventHandlers): void {
  bus.subscribe<UserDeactivatedEvent>("user.deactivated", safe("auth", (e) => revokeSessions.handle(e)));
  bus.subscribe<UserDeletedEvent>("user.deleted", safe("tickets", (e) => releaseTickets.handle(e)));

  bus.subscribe<UserRegisteredEvent>("user.registered", safe("notifications", (e) => accountNotifier.onUserRegistered(e)));
  bus.subscribe<UserActivatedEvent>("user.activated", safe("notifications", (e) => accountNotifier.onUserActivated(e)));
  bus.subscribe<UserCreatedEvent>("user.created", safe("notifications", (e) => accountNotifier.onUserCreated(e)));
  bus.subscribe<PasswordResetRequestedEvent>("auth.password-reset-requested", safe("notifications", (e) => accountNotifier.onPasswordResetRequested(e)));
  bus.subscribe<PasswordResetCompletedEvent>("auth.password-reset-completed", safe("notifications", (e) => accountNotifier.onPasswordResetCompleted(e)));
  bus.subscribe<TicketCreatedEvent>("ticket.created", safe("notifications", (e) => notifier.onTicketCreated(e)));
  bus.subscribe<TicketAssignedEvent>("ticket.assigned", safe("notifications", (e) => notifier.onTicketAssigned(e)));
  bus.subscribe<TicketUpdatedEvent>("ticket.updated", safe("notifications", (e) => notifier.onTicketUpdated(e)));
  bus.subscribe<CommentCreatedEvent>("comment.created", safe("notifications", (e) => notifier.onCommentCreated(e)));

  const audit = auditLogHandler(createLogger("audit"));
  for (const name of AUDITED_EVENTS) bus.subscribe(name, audit);
}
