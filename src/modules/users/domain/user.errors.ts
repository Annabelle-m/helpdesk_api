import { AppError } from "../../../shared/domain/errors/app-error";

export class UserNotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "err-user-404", "Utilisateur introuvable.");
  }
}

export class EmailAlreadyUsedError extends AppError {
  constructor() {
    super("CONFLICT", "err-user-409", "Cette adresse email est déjà utilisée.");
  }
}

export class CannotModifyOwnAccountError extends AppError {
  constructor() {
    super(
      "FORBIDDEN",
      "err-user-self-403",
      "Vous ne pouvez pas supprimer, désactiver ou changer le rôle de votre propre compte."
    );
  }
}
