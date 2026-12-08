import { AppError } from "../../../shared/domain/errors/app-error";

export class TicketNotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "err-ticket-404", "Ticket introuvable.");
  }
}

export class TicketForbiddenError extends AppError {
  constructor() {
    super("FORBIDDEN", "err-ticket-403", "Accès interdit à ce ticket.");
  }
}

export class AssignedUserNotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "err-ticket-user-404", "Utilisateur assigné introuvable.");
  }
}
