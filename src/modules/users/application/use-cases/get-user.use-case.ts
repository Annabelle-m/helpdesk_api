import { can, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import { InsufficientPermissionsError } from "../../../../shared/domain/errors/insufficient-permissions.error";
import type { UseCase } from "../../../../shared/application/use-case";
import { UserNotFoundError } from "../../domain/user.errors";
import type { UserRepository } from "../ports/user.repository";
import { toUserDTO, type UserDTO } from "../dtos/user.dto";

export interface GetUserInput {
  userId: string;
  actor: Actor;
}

export class GetUserUseCase implements UseCase<GetUserInput, UserDTO> {
  constructor(private readonly users: UserRepository) {}

  async execute({ userId, actor }: GetUserInput): Promise<UserDTO> {
    if (actor.id !== userId && !can(actor, Permission.USER_VIEW_ALL)) {
      throw new InsufficientPermissionsError();
    }

    const user = await this.users.findById(userId);

    if (!user) {
      throw new UserNotFoundError();
    }

    return toUserDTO(user);
  }
}
