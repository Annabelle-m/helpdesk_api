import "reflect-metadata";
import { DataSource } from "typeorm";
import { databaseConfig } from "./env";
import { UserOrmEntity } from "../../modules/users/infrastructure/persistence/user.orm-entity";
import { RefreshTokenOrmEntity } from "../../modules/auth/infrastructure/persistence/refresh-token.orm-entity";
import { PasswordResetTokenOrmEntity } from "../../modules/auth/infrastructure/persistence/password-reset-token.orm-entity";
import { TicketOrmEntity } from "../../modules/tickets/infrastructure/persistence/ticket.orm-entity";
import { CommentOrmEntity } from "../../modules/comments/infrastructure/persistence/comment.orm-entity";
import { HistoryOrmEntity } from "../../modules/histories/infrastructure/persistence/history.orm-entity";

export const dataSource = new DataSource({
  type: "postgres",
  host: databaseConfig.host,
  port: databaseConfig.port,
  username: databaseConfig.username,
  password: databaseConfig.password,
  database: databaseConfig.database,
  ssl: databaseConfig.ssl ? { rejectUnauthorized: true } : false,
  entities: [UserOrmEntity, RefreshTokenOrmEntity, PasswordResetTokenOrmEntity, TicketOrmEntity, CommentOrmEntity, HistoryOrmEntity],
  synchronize: databaseConfig.synchronize,
  logging: false
});
