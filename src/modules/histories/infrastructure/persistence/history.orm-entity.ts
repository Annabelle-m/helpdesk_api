import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from "typeorm";
import { HISTORY_ACTIONS, type HistoryAction } from "../../domain/history.entity";

@Entity({ name: "histories" })
export class HistoryOrmEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ type: "uuid" })
  ticketId!: string;

  @Column({ type: "uuid" })
  userId!: string;

  @Column({ type: "enum", enum: HISTORY_ACTIONS })
  action!: HistoryAction;

  @Column({ type: "jsonb", nullable: true })
  previousData!: Record<string, unknown> | null;

  @Column({ type: "jsonb", nullable: true })
  newData!: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt!: Date;
}
