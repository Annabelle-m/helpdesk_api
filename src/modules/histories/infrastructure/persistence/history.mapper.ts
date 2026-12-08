import { History } from "../../domain/history.entity";
import type { HistoryOrmEntity } from "./history.orm-entity";

export const toDomainHistory = (orm: HistoryOrmEntity): History =>
  new History({
    id: orm.id,
    ticketId: orm.ticketId,
    userId: orm.userId,
    action: orm.action,
    previousData: orm.previousData ?? null,
    newData: orm.newData ?? null,
    createdAt: orm.createdAt
  });
