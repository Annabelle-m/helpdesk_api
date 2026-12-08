import type { DataSource, Repository } from "typeorm";
import type {
  NewTicket,
  TicketPage,
  TicketRepository,
  TicketSearchCriteria
} from "../../application/ports/ticket.repository";
import type { Ticket, TicketChanges } from "../../domain/ticket.entity";
import { TicketOrmEntity } from "./ticket.orm-entity";
import { toDomainTicket } from "./ticket.mapper";

export class TypeOrmTicketRepository implements TicketRepository {
  private readonly repository: Repository<TicketOrmEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(TicketOrmEntity);
  }

  async create(data: NewTicket): Promise<Ticket> {
    const saved = await this.repository.save(this.repository.create(data));
    return toDomainTicket(saved);
  }

  async findById(id: string): Promise<Ticket | null> {
    const orm = await this.repository.findOneBy({ id });
    return orm ? toDomainTicket(orm) : null;
  }

  async findAll(filter: { visibleTo?: string } = {}): Promise<Ticket[]> {
    const rows = await this.repository.find({
      where: filter.visibleTo
        ? [{ creatorId: filter.visibleTo }, { assignedToId: filter.visibleTo }]
        : {},
      order: { createdAt: "DESC" }
    });
    return rows.map(toDomainTicket);
  }

  async search(criteria: TicketSearchCriteria): Promise<TicketPage> {
    const query = this.repository.createQueryBuilder("ticket");

    if (criteria.visibleTo) {
      query.andWhere("(ticket.creatorId = :userId OR ticket.assignedToId = :userId)", {
        userId: criteria.visibleTo
      });
    }
    if (criteria.status) {
      query.andWhere("ticket.status = :status", { status: criteria.status });
    }
    if (criteria.priority) {
      query.andWhere("ticket.priority = :priority", { priority: criteria.priority });
    }
    if (criteria.category) {
      query.andWhere("ticket.category = :category", { category: criteria.category });
    }

    query
      .orderBy("ticket.createdAt", "DESC")
      .skip((criteria.page - 1) * criteria.limit)
      .take(criteria.limit);

    const [rows, total] = await query.getManyAndCount();

    return { items: rows.map(toDomainTicket), total };
  }

  async findAssignedTo(userId: string): Promise<Ticket[]> {
    const rows = await this.repository.find({
      where: { assignedToId: userId },
      order: { createdAt: "DESC" }
    });
    return rows.map(toDomainTicket);
  }

  async update(id: string, changes: TicketChanges): Promise<Ticket | null> {
    await this.repository.update(id, changes);
    return this.findById(id);
  }

  async unassignFrom(userId: string): Promise<void> {
    await this.repository.update({ assignedToId: userId }, { assignedToId: null });
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected === 1;
  }
}
