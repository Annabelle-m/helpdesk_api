import type { DataSource, Repository } from "typeorm";
import type { HistoryRepository, NewHistory } from "../../application/ports/history.repository";
import type { History } from "../../domain/history.entity";
import { HistoryOrmEntity } from "./history.orm-entity";
import { toDomainHistory } from "./history.mapper";

export class TypeOrmHistoryRepository implements HistoryRepository {
  private readonly repository: Repository<HistoryOrmEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(HistoryOrmEntity);
  }

  async create(data: NewHistory): Promise<History> {
    const saved = await this.repository.save(this.repository.create(data));
    return toDomainHistory(saved);
  }

  async findByTicketId(ticketId: string): Promise<History[]> {
    const rows = await this.repository.find({ where: { ticketId }, order: { createdAt: "DESC" } });
    return rows.map(toDomainHistory);
  }

  async deleteByTicketId(ticketId: string): Promise<void> {
    await this.repository.delete({ ticketId });
  }
}
