import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import type { CreateTicketUseCase } from "../../application/use-cases/create-ticket.use-case";
import type { ListTicketsUseCase } from "../../application/use-cases/list-tickets.use-case";
import type { GetTicketUseCase } from "../../application/use-cases/get-ticket.use-case";
import type { SearchTicketsUseCase } from "../../application/use-cases/search-tickets.use-case";
import type { ListAssignedTicketsUseCase } from "../../application/use-cases/list-assigned-tickets.use-case";
import type { UpdateTicketUseCase } from "../../application/use-cases/update-ticket.use-case";
import type { DeleteTicketUseCase } from "../../application/use-cases/delete-ticket.use-case";
import type { AssignTicketUseCase } from "../../application/use-cases/assign-ticket.use-case";
import { TicketPresenter } from "./ticket.presenter";
import type { SearchTicketsQuery } from "./ticket.schemas";

export interface TicketUseCases {
  createTicket: CreateTicketUseCase;
  listTickets: ListTicketsUseCase;
  getTicket: GetTicketUseCase;
  searchTickets: SearchTicketsUseCase;
  listAssignedTickets: ListAssignedTicketsUseCase;
  updateTicket: UpdateTicketUseCase;
  deleteTicket: DeleteTicketUseCase;
  assignTicket: AssignTicketUseCase;
}

export class TicketController {
  constructor(private readonly useCases: TicketUseCases) {}

  create = async (req: Request, res: Response) => {
    const ticket = await this.useCases.createTicket.execute({ ...req.body, actor: req.user! });

    return res.status(201).json(ApiResponse.data(TicketPresenter.toHTTP(ticket)));
  };

  findAll = async (req: Request, res: Response) => {
    const tickets = await this.useCases.listTickets.execute({ actor: req.user! });

    return res.status(200).json(ApiResponse.data(tickets.map(TicketPresenter.toHTTP)));
  };

  findById = async (req: Request, res: Response) => {
    const ticket = await this.useCases.getTicket.execute({ ticketId: req.params.id, actor: req.user! });

    return res.status(200).json(ApiResponse.data(TicketPresenter.toHTTP(ticket)));
  };

  findWithFilters = async (req: Request, res: Response) => {
    const query = req.query as unknown as SearchTicketsQuery;

    const result = await this.useCases.searchTickets.execute({ ...query, actor: req.user! });

    return res.status(200).json(
      ApiResponse.paginated(result.items.map(TicketPresenter.toHTTP), {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages
      })
    );
  };

  findAssignedTo = async (req: Request, res: Response) => {
    const tickets = await this.useCases.listAssignedTickets.execute({ actor: req.user! });

    return res.status(200).json(ApiResponse.data(tickets.map(TicketPresenter.toHTTP)));
  };

  update = async (req: Request, res: Response) => {
    const ticket = await this.useCases.updateTicket.execute({
      ticketId: req.params.id,
      data: req.body,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(TicketPresenter.toHTTP(ticket)));
  };

  delete = async (req: Request, res: Response) => {
    await this.useCases.deleteTicket.execute({ ticketId: req.params.id, actor: req.user! });

    return res.status(200).json(ApiResponse.message("Ticket supprimé avec succès."));
  };

  assign = async (req: Request, res: Response) => {
    const ticket = await this.useCases.assignTicket.execute({
      ticketId: req.params.id,
      assignedToId: req.body.assignedToId,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(TicketPresenter.toHTTP(ticket)));
  };
}
