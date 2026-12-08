import { In, type DataSource, type Repository } from "typeorm";
import type { PermissionSet } from "../../../../shared/domain/permissions";
import type { NewUser, UserChanges, UserRepository } from "../../application/ports/user.repository";
import { EmailAlreadyUsedError } from "../../domain/user.errors";
import type { User } from "../../domain/user.entity";
import { UserOrmEntity } from "./user.orm-entity";
import { toDomainUser } from "./user.mapper";

const toColumns = <T extends { customPermissions?: PermissionSet | null }>({ customPermissions, ...rest }: T) => ({
  ...rest,
  ...(customPermissions === undefined ? {} : { customPermissions: customPermissions === null ? null : customPermissions.toBigInt() })
});

const PG_UNIQUE_VIOLATION = "23505";

export class TypeOrmUserRepository implements UserRepository {
  private readonly repository: Repository<UserOrmEntity>;

  constructor(dataSource: DataSource) {
    this.repository = dataSource.getRepository(UserOrmEntity);
  }

  async findById(id: string): Promise<User | null> {
    const orm = await this.repository.findOneBy({ id });
    return orm ? toDomainUser(orm) : null;
  }

  async findByIds(ids: string[]): Promise<User[]> {
    if (ids.length === 0) return [];
    return (await this.repository.findBy({ id: In(ids) })).map(toDomainUser);
  }

  async findByEmail(email: string): Promise<User | null> {
    const orm = await this.repository.findOneBy({ email });
    return orm ? toDomainUser(orm) : null;
  }

  async findAll(): Promise<User[]> {
    const rows = await this.repository.find({ order: { createdAt: "DESC" } });
    return rows.map(toDomainUser);
  }

  async create(data: NewUser): Promise<User> {
    try {
      const saved = await this.repository.save(this.repository.create(toColumns(data)));
      return toDomainUser(saved);
    } catch (error) {
      throw this.mapError(error);
    }
  }

  async update(id: string, changes: UserChanges): Promise<User | null> {
    if (Object.keys(changes).length > 0) {
      try {
        await this.repository.update(id, toColumns(changes));
      } catch (error) {
        throw this.mapError(error);
      }
    }
    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete(id);
    return result.affected === 1;
  }

  private mapError(error: unknown): unknown {
    const duplicate =
      typeof error === "object" && error !== null && "code" in error && error.code === PG_UNIQUE_VIOLATION;
    return duplicate ? new EmailAlreadyUsedError() : error;
  }
}
