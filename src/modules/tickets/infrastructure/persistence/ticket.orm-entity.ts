import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn
} from "typeorm";
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  type TicketCategory,
  type TicketPriority,
  type TicketStatus
} from "../../domain/ticket.types";

@Entity({ name: "tickets" })
export class TicketOrmEntity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column("varchar", { length: 100 })
  title!: string;

  @Column({ type: "text" })
  description!: string;

  @Column({ type: "enum", enum: TICKET_PRIORITIES, default: "MEDIUM" })
  priority!: TicketPriority;

  @Column({ type: "enum", enum: TICKET_CATEGORIES })
  category!: TicketCategory;

  @Column({ type: "enum", enum: TICKET_STATUSES, default: "OPEN" })
  status!: TicketStatus;

  @Column({ type: "uuid" })
  creatorId!: string;

  @Column({ type: "uuid", nullable: true })
  assignedToId!: string | null;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: "timestamp", nullable: true })
  resolvedAt!: Date | null;
}
