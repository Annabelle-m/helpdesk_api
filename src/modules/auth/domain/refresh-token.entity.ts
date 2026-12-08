export interface RefreshTokenProps {
  id: string;
  userId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  revokedAt: Date | null;
  replacedByTokenId: string | null;
  createdAt: Date;
}

export interface RefreshToken extends Readonly<RefreshTokenProps> {}

export class RefreshToken {
  constructor(props: RefreshTokenProps) {
    Object.assign(this, props);
  }

  isRevoked(): boolean {
    return this.revokedAt !== null;
  }

  isExpired(now: Date = new Date()): boolean {
    return this.expiresAt <= now;
  }

  matches(claims: { tokenId: string; userId: string; familyId: string }): boolean {
    return (
      this.id === claims.tokenId &&
      this.userId === claims.userId &&
      this.familyId === claims.familyId
    );
  }
}
