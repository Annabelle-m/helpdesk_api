import { IsNull, type DataSource, type Repository } from "typeorm";
import type {
  NewPasswordResetToken,
  PasswordResetTokenRepository
} from "../../application/ports/password-reset-token.repository";
import type { PasswordResetToken } from "../../domain/password-reset-token.entity";
import { PasswordResetTokenOrmEntity } from "./password-reset-token.orm-entity";
import { toDomainPasswordResetToken } from "./password-reset-token.mapper";

export class TypeOrmPasswordResetTokenRepository implements PasswordResetTokenRepository {
  private readonly repository: Repository<PasswordResetTokenOrmEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(PasswordResetTokenOrmEntity);
  }

  async create(data: NewPasswordResetToken): Promise<PasswordResetToken> {
    return toDomainPasswordResetToken(await this.repository.save(this.repository.create(data)));
  }

  async findByHash(tokenHash: string): Promise<PasswordResetToken | null> {
    const orm = await this.repository.findOneBy({ tokenHash });
    return orm ? toDomainPasswordResetToken(orm) : null;
  }

  async consume(id: string): Promise<boolean> {
    const result = await this.repository.update({ id, usedAt: IsNull() }, { usedAt: new Date() });
    return result.affected === 1;
  }

  async invalidateAllForUser(userId: string): Promise<void> {
    await this.repository.update({ userId, usedAt: IsNull() }, { usedAt: new Date() });
  }
}
