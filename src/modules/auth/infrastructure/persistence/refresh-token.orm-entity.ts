import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn
} from "typeorm";
import { UserOrmEntity } from "../../../users/infrastructure/persistence/user.orm-entity";

@Entity({ name: "refresh_tokens" })
export class RefreshTokenOrmEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  userId!: string;

  @Column({ type: "uuid" })
  familyId!: string;

  @ManyToOne(() => UserOrmEntity, { onDelete: "CASCADE" })
  @JoinColumn({ name: "userId" })
  user!: UserOrmEntity;

  @Column({ type: "varchar", length: 255, unique: true })
  tokenHash!: string;

  @Column({ type: "timestamp" })
  expiresAt!: Date;

  @Column({ type: "timestamp", nullable: true })
  revokedAt!: Date | null;

  @Column({ type: "uuid", nullable: true })
  replacedByTokenId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;
}
