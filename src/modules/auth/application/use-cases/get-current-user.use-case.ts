import type { Actor } from "../../../../shared/domain/actor";
import type { UseCase } from "../../../../shared/application/use-case";
import type { UserRepository } from "../../../users/application/ports/user.repository";
import { toUserDTO, type UserDTO } from "../../../users/application/dtos/user.dto";
import { UserNotFoundError } from "../../../users/domain/user.errors";

export interface GetCurrentUserInput {
  actor: Actor;
}

export class GetCurrentUserUseCase implements UseCase<GetCurrentUserInput, UserDTO> {
  constructor(private readonly users: UserRepository) {}

  async execute({ actor }: GetCurrentUserInput): Promise<UserDTO> {
    const user = await this.users.findById(actor.id);

    if (!user) {
      throw new UserNotFoundError();
    }

    return toUserDTO(user);
  }
}
