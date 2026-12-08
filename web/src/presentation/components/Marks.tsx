import type { TicketPriority, TicketStatus } from "../../domain/ticket";
import { ApiError } from "../../application/errors";
import { PRIORITY_LABEL, STATUS_LABEL } from "../labels";

export const StatusMark = ({ status }: { status: TicketStatus }) => (
  <span className={`badge badge--${status.toLowerCase()}`}>{STATUS_LABEL[status]}</span>
);

const BARS: Record<TicketPriority, number> = { LOW: 1, MEDIUM: 2, HIGH: 3, URGENT: 4 };

export const PriorityMark = ({ priority }: { priority: TicketPriority }) => (
  <span className={`priority priority--${priority.toLowerCase()}`}>
    <span className="bars" aria-hidden>
      {[1, 2, 3, 4].map((i) => <i key={i} className={i <= BARS[priority] ? "on" : ""} />)}
    </span>
    {PRIORITY_LABEL[priority]}
  </span>
);

export const ErrorNote = ({ error }: { error: Error | null }) =>
  error ? (
    <div className="error" role="alert">
      {error instanceof ApiError && error.fields.length > 0
        ? error.fields.map((f) => <p key={f.field}>{f.message}</p>)
        : <p>{error.message}</p>}
    </div>
  ) : null;

export const EmptyState = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="empty">
    <strong>{title}</strong>
    {hint && <span>{hint}</span>}
  </div>
);
