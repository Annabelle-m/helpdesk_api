import { ApiError } from "../application/errors";
import type { SessionStore } from "../application/ports/session-store";

export interface Envelope<T> {
  data: T;
  pagination?: { total: number; page: number; limit: number; totalPages: number };
  message?: string;
}

export class HttpClient {
  private refreshing: Promise<boolean> | null = null;

  constructor(
    private readonly baseUrl: string,
    private readonly store: SessionStore,
    private readonly onSessionExpired: () => void
  ) {}

  get<T>(path: string) { return this.request<T>("GET", path); }
  post<T>(path: string, body?: unknown) { return this.request<T>("POST", path, body); }
  patch<T>(path: string, body?: unknown) { return this.request<T>("PATCH", path, body); }
  delete<T>(path: string) { return this.request<T>("DELETE", path); }

  async request<T>(method: string, path: string, body?: unknown, retried = false): Promise<Envelope<T>> {
    const token = this.store.load()?.accessToken;

    let response: Response;
    try {
      response = await fetch(this.baseUrl + path, {
        method,
        headers: {
          ...(body !== undefined && { "content-type": "application/json" }),
          ...(token && { authorization: `Bearer ${token}` })
        },
        body: body !== undefined ? JSON.stringify(body) : undefined
      });
    } catch {
      throw new ApiError("Impossible de joindre le serveur.", "network", 0);
    }

    const json = await response.json().catch(() => null);

    if (response.ok) return json as Envelope<T>;

    if (response.status === 401 && !retried && token && !path.startsWith("/auth/")) {
      if (await this.refresh()) return this.request<T>(method, path, body, true);
      this.onSessionExpired();
    }

    throw new ApiError(
      json?.message ?? "Une erreur est survenue.",
      json?.code ?? "unknown",
      response.status,
      json?.details?.fields ?? []
    );
  }

  private refresh(): Promise<boolean> {
    this.refreshing ??= this.doRefresh().finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  private async doRefresh(): Promise<boolean> {
    const session = this.store.load();
    if (!session) return false;

    try {
      const res = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refreshToken: session.refreshToken })
      });
      if (!res.ok) { this.store.clear(); return false; }
      this.store.save((await res.json()).data);
      return true;
    } catch {
      return false;
    }
  }
}
