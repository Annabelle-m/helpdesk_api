import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import type { CreateCommentUseCase } from "../../application/use-cases/create-comment.use-case";
import type { ListTicketCommentsUseCase } from "../../application/use-cases/list-ticket-comments.use-case";
import type { UpdateCommentUseCase } from "../../application/use-cases/update-comment.use-case";
import type { DeleteCommentUseCase } from "../../application/use-cases/delete-comment.use-case";
import { CommentPresenter } from "./comment.presenter";

export interface CommentUseCases {
  createComment: CreateCommentUseCase;
  listTicketComments: ListTicketCommentsUseCase;
  updateComment: UpdateCommentUseCase;
  deleteComment: DeleteCommentUseCase;
}

export class CommentController {
  constructor(private readonly useCases: CommentUseCases) {}

  create = async (req: Request, res: Response) => {
    const comment = await this.useCases.createComment.execute({
      ticketId: req.params.ticketId,
      content: req.body.content,
      actor: req.user!
    });

    return res.status(201).json(ApiResponse.data(CommentPresenter.toHTTP(comment)));
  };

  findByTicketId = async (req: Request, res: Response) => {
    const comments = await this.useCases.listTicketComments.execute({
      ticketId: req.params.ticketId,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(comments.map(CommentPresenter.toHTTP)));
  };

  update = async (req: Request, res: Response) => {
    const comment = await this.useCases.updateComment.execute({
      commentId: req.params.id,
      content: req.body.content,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(CommentPresenter.toHTTP(comment)));
  };

  delete = async (req: Request, res: Response) => {
    await this.useCases.deleteComment.execute({ commentId: req.params.id, actor: req.user! });

    return res.status(200).json(ApiResponse.message("Commentaire supprimé avec succès."));
  };
}
