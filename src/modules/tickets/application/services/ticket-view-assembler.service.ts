import type { UserRepository } from "../../../users/application/ports/user.repository";
import type { Ticket } from "../../domain/ticket.entity";
import { toTicketDTO, type TicketViewDTO } from "../dtos/ticket.dto";

export class TicketViewAssembler {
  constructor(private readonly users: UserRepository) {}

  async one(ticket: Ticket): Promise<TicketViewDTO> {
    return (await this.many([ticket]))[0];
  }

  async many(tickets: Ticket[]): Promise<TicketViewDTO[]> {
    const ids = [...new Set(tickets.map((t) => t.assignedToId).filter((id): id is string => !!id))];
    const names = new Map((await this.users.findByIds(ids)).map((u) => [u.id, u.name]));

    return tickets.map((t) => ({
      ...toTicketDTO(t),
      assignedToName: t.assignedToId ? names.get(t.assignedToId) ?? null : null
    }));
  }
}
