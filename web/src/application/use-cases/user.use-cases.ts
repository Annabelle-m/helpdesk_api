import type { User } from "../../domain/user";
import type { NewUser, UserGateway, UserPatch } from "../ports/user.gateway";

export class ListUsersUseCase {
  constructor(private users: UserGateway) {}
  execute(): Promise<User[]> { return this.users.list(); }
}

export class CreateUserUseCase {
  constructor(private users: UserGateway) {}
  execute(input: NewUser): Promise<User> { return this.users.create(input); }
}

export class UpdateUserUseCase {
  constructor(private users: UserGateway) {}
  execute(id: string, patch: UserPatch): Promise<User> { return this.users.update(id, patch); }
}

export class DeleteUserUseCase {
  constructor(private users: UserGateway) {}
  execute(id: string): Promise<void> { return this.users.remove(id); }
}
