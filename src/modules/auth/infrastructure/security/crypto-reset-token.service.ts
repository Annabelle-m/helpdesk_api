import { createHash, randomBytes } from "node:crypto";
import type { GeneratedResetToken, ResetTokenService } from "../../application/ports/reset-token.service";

/** Jeton opaque de 256 bits ; seule son empreinte SHA-256 est stockée. */
export class CryptoResetTokenService implements ResetTokenService {
  generate(): GeneratedResetToken {
    const token = randomBytes(32).toString("base64url");
    return { token, tokenHash: this.hash(token) };
  }

  hash(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }
}
