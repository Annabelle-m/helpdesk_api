export type HistoryAction = "TICKET_CREATED" | "TICKET_UPDATED" | "TICKET_ASSIGNED" | "COMMENT_ADDED";

export interface HistoryEntry {
  id: string;
  ticketId: string;
  userId: string;
  action: HistoryAction;
  previousData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  createdAt: Date;
}
