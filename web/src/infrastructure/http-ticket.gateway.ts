import type { NewTicket, TicketGateway, TicketPatch, TicketQuery } from "../application/ports/ticket.gateway";
import type { Page } from "../application/pagination";
import type { Ticket } from "../domain/ticket";
import type { HistoryEntry } from "../domain/history";
import type { HttpClient } from "./http-client";

type TicketJson = Omit<Ticket, "createdAt" | "updatedAt" | "resolvedAt"> & {
  createdAt: string; updatedAt: string; resolvedAt: string | null;
};
type HistoryJson = Omit<HistoryEntry, "createdAt"> & { createdAt: string };

const toTicket = (t: TicketJson): Ticket => ({
  ...t,
  createdAt: new Date(t.createdAt),
  updatedAt: new Date(t.updatedAt),
  resolvedAt: t.resolvedAt ? new Date(t.resolvedAt) : null
});

export class HttpTicketGateway implements TicketGateway {
  constructor(private http: HttpClient) {}

  async search(query: TicketQuery): Promise<Page<Ticket>> {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== "") params.set(key, String(value));
    }
    const { data, pagination } = await this.http.get<TicketJson[]>(`/tickets/search?${params}`);
    return {
      items: data.map(toTicket),
      total: pagination?.total ?? data.length,
      page: pagination?.page ?? query.page,
      limit: pagination?.limit ?? query.limit,
      totalPages: pagination?.totalPages ?? 1
    };
  }

  async assignedToMe(): Promise<Ticket[]> {
    return (await this.http.get<TicketJson[]>("/tickets/assigned")).data.map(toTicket);
  }

  async get(id: string): Promise<Ticket> {
    return toTicket((await this.http.get<TicketJson>(`/tickets/${id}`)).data);
  }

  async create(input: NewTicket): Promise<Ticket> {
    return toTicket((await this.http.post<TicketJson>("/tickets", input)).data);
  }

  async update(id: string, patch: TicketPatch): Promise<Ticket> {
    return toTicket((await this.http.patch<TicketJson>(`/tickets/${id}`, patch)).data);
  }

  async assign(id: string, userId: string | null): Promise<Ticket> {
    return toTicket((await this.http.patch<TicketJson>(`/tickets/${id}/assign`, { assignedToId: userId })).data);
  }

  async remove(id: string): Promise<void> {
    await this.http.delete(`/tickets/${id}`);
  }

  async history(id: string): Promise<HistoryEntry[]> {
    const { data } = await this.http.get<HistoryJson[]>(`/tickets/${id}/history`);
    return data.map((h) => ({ ...h, createdAt: new Date(h.createdAt) }));
  }
}
