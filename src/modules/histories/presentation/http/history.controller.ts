import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import type { ListTicketHistoryUseCase } from "../../application/use-cases/list-ticket-history.use-case";
import { HistoryPresenter } from "./history.presenter";

export interface HistoryUseCases {
  listTicketHistory: ListTicketHistoryUseCase;
}

export class HistoryController {
  constructor(private readonly useCases: HistoryUseCases) {}

  findByTicketId = async (req: Request, res: Response) => {
    const histories = await this.useCases.listTicketHistory.execute({
      ticketId: req.params.ticketId,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(histories.map(HistoryPresenter.toHTTP)));
  };
}
