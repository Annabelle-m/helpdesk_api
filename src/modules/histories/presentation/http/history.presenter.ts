import type { HistoryDTO } from "../../application/dtos/history.dto";

export class HistoryPresenter {
  static toHTTP(history: HistoryDTO) {
    return {
      id: history.id,
      ticketId: history.ticketId,
      userId: history.userId,
      action: history.action,
      previousData: history.previousData,
      newData: history.newData,
      createdAt: history.createdAt.toISOString()
    };
  }
}
