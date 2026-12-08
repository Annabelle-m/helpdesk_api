import type { History, HistoryAction } from "../../domain/history.entity";

export interface HistoryDTO {
  id: string;
  ticketId: string;
  userId: string;
  action: HistoryAction;
  previousData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  createdAt: Date;
}

export const toHistoryDTO = (history: History): HistoryDTO => ({
  id: history.id,
  ticketId: history.ticketId,
  userId: history.userId,
  action: history.action,
  previousData: history.previousData,
  newData: history.newData,
  createdAt: history.createdAt
});
