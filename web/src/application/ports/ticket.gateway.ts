import type {
  Ticket, TicketCategory, TicketPriority, TicketStatus
} from "../../domain/ticket";
import type { HistoryEntry } from "../../domain/history";
import type { Page } from "../pagination";

export interface TicketQuery {
  status?: TicketStatus;
  priority?: TicketPriority;
  category?: TicketCategory;
  page: number;
  limit: number;
}

export interface NewTicket {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
  assignedToId?: string | null;
}

export type TicketPatch = Partial<NewTicket & { status: TicketStatus }>;

export interface TicketGateway {
  search(query: TicketQuery): Promise<Page<Ticket>>;
  assignedToMe(): Promise<Ticket[]>;
  get(id: string): Promise<Ticket>;
  create(input: NewTicket): Promise<Ticket>;
  update(id: string, patch: TicketPatch): Promise<Ticket>;
  assign(id: string, userId: string | null): Promise<Ticket>;
  remove(id: string): Promise<void>;
  history(id: string): Promise<HistoryEntry[]>;
}
