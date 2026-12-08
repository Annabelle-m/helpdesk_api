import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";
import { USER_ROLES, type UserRole } from "../../../../shared/domain/actor";

@Entity({ name: "users" })
export class UserOrmEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "varchar", length: 100 })
  name!: string;

  @Column({ type: "varchar", length: 150, unique: true })
  email!: string;

  @Column({ type: "varchar", length: 255 })
  passwordHash!: string;

  @Column({ type: "enum", enum: USER_ROLES, default: "USER" })
  role!: UserRole;

  @Column({ type: "boolean", default: true })
  active!: boolean;

  @Column({
    type: "bigint",
    nullable: true,
    transformer: {
      to: (value: bigint | null | undefined) => (value === null || value === undefined ? value : value.toString()),
      from: (value: string | null) => (value === null ? null : BigInt(value))
    }
  })
  customPermissions!: bigint | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
