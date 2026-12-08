import { assertCanAny, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { UserRepository } from "../ports/user.repository";
import { toUserDTO, type UserDTO } from "../dtos/user.dto";

export interface ListUsersInput {
  actor: Actor;
}

export class ListUsersUseCase implements UseCase<ListUsersInput, UserDTO[]> {
  constructor(private readonly users: UserRepository) {}

  async execute({ actor }: ListUsersInput): Promise<UserDTO[]> {
    assertCanAny(actor, Permission.USER_VIEW_ALL, Permission.TICKET_ASSIGN);

    return (await this.users.findAll()).map(toUserDTO);
  }
}
