export const HISTORY_ACTIONS = [
  "TICKET_CREATED",
  "TICKET_UPDATED",
  "TICKET_ASSIGNED",
  "COMMENT_ADDED"
] as const;

export type HistoryAction = (typeof HISTORY_ACTIONS)[number];

export interface HistoryProps {
  id: string;
  ticketId: string;
  userId: string;
  action: HistoryAction;
  previousData: Record<string, unknown> | null;
  newData: Record<string, unknown> | null;
  createdAt: Date;
}

export interface History extends Readonly<HistoryProps> {}

export class History {
  constructor(props: HistoryProps) {
    Object.assign(this, props);
  }
}
