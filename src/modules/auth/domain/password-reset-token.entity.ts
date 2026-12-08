export interface PasswordResetTokenProps {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: Date;
  usedAt: Date | null;
  createdAt: Date;
}

export interface PasswordResetToken extends Readonly<PasswordResetTokenProps> {}

export class PasswordResetToken {
  constructor(props: PasswordResetTokenProps) {
    Object.assign(this, props);
  }

  isUsed(): boolean {
    return this.usedAt !== null;
  }

  isExpired(now: Date = new Date()): boolean {
    return this.expiresAt <= now;
  }

  isUsable(now: Date = new Date()): boolean {
    return !this.isUsed() && !this.isExpired(now);
  }
}
