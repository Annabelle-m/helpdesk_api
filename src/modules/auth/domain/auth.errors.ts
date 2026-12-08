import { AppError } from "../../../shared/domain/errors/app-error";

export class InvalidCredentialsError extends AppError {
  constructor() {
    super("UNAUTHENTICATED", "err-auth-401", "Email ou mot de passe incorrect.");
  }
}

export class InvalidTokenError extends AppError {
  constructor() {
    super("UNAUTHENTICATED", "err-auth-token-401", "Token invalide ou expiré.");
  }
}

export class TokenReuseError extends AppError {
  constructor() {
    super("UNAUTHENTICATED", "err-auth-reuse-401", "Réutilisation d'un Refresh Token détectée.");
  }
}

export class AuthenticatedUserNotFoundError extends AppError {
  constructor() {
    super("NOT_FOUND", "err-auth-user-404", "Utilisateur introuvable.");
  }
}

export class AuthenticationRequiredError extends AppError {
  constructor() {
    super("UNAUTHENTICATED", "err-auth-required-401", "Authentification requise.");
  }
}

export class InvalidAccessTokenError extends AppError {
  constructor() {
    super("UNAUTHENTICATED", "err-auth-access-401", "Access Token invalide ou expiré.");
  }
}

export class AccountInactiveError extends AppError {
  constructor() {
    super(
      "FORBIDDEN",
      "err-auth-inactive-403",
      "Votre compte n'est pas activé. Un administrateur doit d'abord le valider."
    );
  }
}

export class WrongCurrentPasswordError extends AppError {
  constructor() {
    super("VALIDATION", "err-auth-password-400", "Le mot de passe actuel est incorrect.");
  }
}

export class PasswordUnchangedError extends AppError {
  constructor() {
    super("VALIDATION", "err-auth-password-same-400", "Le nouveau mot de passe doit être différent de l'actuel.");
  }
}

export class InvalidResetTokenError extends AppError {
  constructor() {
    super("VALIDATION", "err-auth-reset-400", "Ce lien de réinitialisation est invalide ou a expiré. Faites une nouvelle demande.");
  }
}
