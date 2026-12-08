import type { History, HistoryAction } from "../../domain/history.entity";

export interface NewHistory {
  ticketId: string;
  userId: string;
  action: HistoryAction;
  previousData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
}

export interface HistoryRepository {
  create(data: NewHistory): Promise<History>;
  findByTicketId(ticketId: string): Promise<History[]>;
  deleteByTicketId(ticketId: string): Promise<void>;
}
