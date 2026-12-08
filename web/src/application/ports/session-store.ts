export interface Session {
  accessToken: string;
  refreshToken: string;
}

export interface SessionStore {
  load(): Session | null;
  save(session: Session): void;
  clear(): void;
}
