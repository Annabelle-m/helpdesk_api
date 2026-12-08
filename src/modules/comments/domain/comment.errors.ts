import { AppError } from "../../../shared/domain/errors/app-error";

export class CommentNotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "err-comment-404", "Commentaire introuvable.");
  }
}

export class CommentForbiddenError extends AppError {
  constructor() {
    super("FORBIDDEN", "err-comment-403", "Accès interdit à ce commentaire.");
  }
}
