import type { Ticket } from "../../domain/ticket";
import type { HistoryEntry } from "../../domain/history";
import type { Page } from "../pagination";
import type { NewTicket, TicketGateway, TicketPatch, TicketQuery } from "../ports/ticket.gateway";

export class SearchTicketsUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(query: TicketQuery): Promise<Page<Ticket>> { return this.tickets.search(query); }
}

export class ListAssignedTicketsUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(): Promise<Ticket[]> { return this.tickets.assignedToMe(); }
}

export class GetTicketUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(id: string): Promise<Ticket> { return this.tickets.get(id); }
}

export class CreateTicketUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(input: NewTicket): Promise<Ticket> { return this.tickets.create(input); }
}

export class UpdateTicketUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(id: string, patch: TicketPatch): Promise<Ticket> { return this.tickets.update(id, patch); }
}

export class AssignTicketUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(id: string, userId: string | null): Promise<Ticket> { return this.tickets.assign(id, userId); }
}

export class DeleteTicketUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(id: string): Promise<void> { return this.tickets.remove(id); }
}

export class ListTicketHistoryUseCase {
  constructor(private tickets: TicketGateway) {}
  execute(id: string): Promise<HistoryEntry[]> { return this.tickets.history(id); }
}

export interface TicketStats {
  OPEN: number;
  IN_PROGRESS: number;
  RESOLVED: number;
  CLOSED: number;
  URGENT: number;
}

export class GetTicketStatsUseCase {
  constructor(private tickets: TicketGateway) {}

  async execute(): Promise<TicketStats> {
    const count = async (filter: Partial<TicketQuery>) =>
      (await this.tickets.search({ page: 1, limit: 1, ...filter })).total;

    const [OPEN, IN_PROGRESS, RESOLVED, CLOSED, URGENT] = await Promise.all([
      count({ status: "OPEN" }),
      count({ status: "IN_PROGRESS" }),
      count({ status: "RESOLVED" }),
      count({ status: "CLOSED" }),
      count({ priority: "URGENT" })
    ]);

    return { OPEN, IN_PROGRESS, RESOLVED, CLOSED, URGENT };
  }
}
