import type { DataSource, Repository } from "typeorm";
import type { CommentRepository, NewComment } from "../../application/ports/comment.repository";
import type { Comment } from "../../domain/comment.entity";
import { CommentOrmEntity } from "./comment.orm-entity";
import { toDomainComment } from "./comment.mapper";

export class TypeOrmCommentRepository implements CommentRepository {
  private readonly repository: Repository<CommentOrmEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(CommentOrmEntity);
  }

  async create(data: NewComment): Promise<Comment> {
    const saved = await this.repository.save(this.repository.create(data));
    return toDomainComment(saved);
  }

  async findById(id: string): Promise<Comment | null> {
    const orm = await this.repository.findOneBy({ id });
    return orm ? toDomainComment(orm) : null;
  }

  async findByTicketId(ticketId: string): Promise<Comment[]> {
    const rows = await this.repository.find({ where: { ticketId }, order: { createdAt: "ASC" } });
    return rows.map(toDomainComment);
  }

  async updateContent(id: string, content: string): Promise<Comment | null> {
    await this.repository.update(id, { content });
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected === 1;
  }

  async deleteByTicketId(ticketId: string): Promise<void> {
    await this.repository.delete({ ticketId });
  }
}
