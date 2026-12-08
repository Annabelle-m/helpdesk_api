import { AppError } from "./app-error";

export class InsufficientPermissionsError extends AppError {
  constructor() {
    super(
      "FORBIDDEN",
      "err-auth-forbidden-403",
      "Vous n'avez pas les droits nécessaires pour effectuer cette action."
    );
  }
}
