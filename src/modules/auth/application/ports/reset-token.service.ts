export interface GeneratedResetToken {
  /** Valeur envoyée à l'utilisateur (jamais stockée). */
  token: string;
  /** Empreinte stockée en base. */
  tokenHash: string;
}

export interface ResetTokenService {
  generate(): GeneratedResetToken;
  hash(token: string): string;
}
