import { IsNull, type DataSource, type Repository } from "typeorm";
import type {
  NewRefreshToken,
  RefreshTokenRepository
} from "../../application/ports/refresh-token.repository";
import { TokenReuseError } from "../../domain/auth.errors";
import type { RefreshToken } from "../../domain/refresh-token.entity";
import { RefreshTokenOrmEntity } from "./refresh-token.orm-entity";
import { toDomainRefreshToken } from "./refresh-token.mapper";

export class TypeOrmRefreshTokenRepository implements RefreshTokenRepository {
  private readonly repository: Repository<RefreshTokenOrmEntity>;

  constructor(private readonly dataSource: DataSource) {
    this.repository = dataSource.getRepository(RefreshTokenOrmEntity);
  }

  async create(data: NewRefreshToken): Promise<RefreshToken> {
    const saved = await this.repository.save(this.repository.create(data));
    return toDomainRefreshToken(saved);
  }

  async findByHash(tokenHash: string): Promise<RefreshToken | null> {
    const orm = await this.repository.findOneBy({ tokenHash });
    return orm ? toDomainRefreshToken(orm) : null;
  }

  async revoke(id: string): Promise<void> {
    await this.repository.update({ id, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.repository.update({ familyId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  async revokeAllForUser(userId: string): Promise<void> {
    await this.repository.update({ userId, revokedAt: IsNull() }, { revokedAt: new Date() });
  }

  async rotate(oldTokenId: string, newToken: NewRefreshToken): Promise<RefreshToken> {
    return this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(RefreshTokenOrmEntity);

      const saved = await repository.save(repository.create(newToken));

      const result = await repository.update(
        { id: oldTokenId, revokedAt: IsNull() },
        { revokedAt: new Date(), replacedByTokenId: saved.id }
      );

      if (result.affected !== 1) {
        throw new TokenReuseError();
      }

      return toDomainRefreshToken(saved);
    });
  }
}
