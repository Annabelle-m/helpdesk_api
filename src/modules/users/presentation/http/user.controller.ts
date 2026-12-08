import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import type { CreateUserUseCase } from "../../application/use-cases/create-user.use-case";
import type { GetUserUseCase } from "../../application/use-cases/get-user.use-case";
import type { ListUsersUseCase } from "../../application/use-cases/list-users.use-case";
import type { UpdateUserUseCase } from "../../application/use-cases/update-user.use-case";
import type { DeleteUserUseCase } from "../../application/use-cases/delete-user.use-case";
import { UserPresenter } from "./user.presenter";

export interface UserUseCases {
  createUser: CreateUserUseCase;
  getUser: GetUserUseCase;
  listUsers: ListUsersUseCase;
  updateUser: UpdateUserUseCase;
  deleteUser: DeleteUserUseCase;
}

export class UserController {
  constructor(private readonly useCases: UserUseCases) {}

  create = async (req: Request, res: Response) => {
    const user = await this.useCases.createUser.execute({ ...req.body, actor: req.user! });

    return res.status(201).json(ApiResponse.data(UserPresenter.toHTTP(user)));
  };

  findById = async (req: Request, res: Response) => {
    const user = await this.useCases.getUser.execute({ userId: req.params.id, actor: req.user! });

    return res.status(200).json(ApiResponse.data(UserPresenter.toHTTP(user)));
  };

  findAll = async (req: Request, res: Response) => {
    const users = await this.useCases.listUsers.execute({ actor: req.user! });

    return res.status(200).json(ApiResponse.data(users.map(UserPresenter.toHTTP)));
  };

  update = async (req: Request, res: Response) => {
    const user = await this.useCases.updateUser.execute({
      userId: req.params.id,
      changes: req.body,
      actor: req.user!
    });

    return res.status(200).json(ApiResponse.data(UserPresenter.toHTTP(user)));
  };

  delete = async (req: Request, res: Response) => {
    await this.useCases.deleteUser.execute({ userId: req.params.id, actor: req.user! });

    return res.status(200).json(ApiResponse.message("Utilisateur supprimé avec succès."));
  };
}
