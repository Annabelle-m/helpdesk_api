import { assertCan, type Actor } from "../../../../shared/domain/actor";
import { Permission } from "../../../../shared/domain/permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import { CannotModifyOwnAccountError, UserNotFoundError } from "../../domain/user.errors";
import type { UserRepository } from "../ports/user.repository";
import type { UserDeletedEvent } from "../events/user.events";

export interface DeleteUserInput {
  userId: string;
  actor: Actor;
}

export class DeleteUserUseCase implements UseCase<DeleteUserInput, void> {
  constructor(
    private readonly users: UserRepository,
    private readonly events: EventPublisher
  ) {}

  async execute({ userId, actor }: DeleteUserInput): Promise<void> {
    assertCan(actor, Permission.USER_DELETE);

    if (userId === actor.id) throw new CannotModifyOwnAccountError();

    if (!(await this.users.delete(userId))) throw new UserNotFoundError();

    this.events.publish({ name: "user.deleted", payload: { userId, byId: actor.id } } satisfies UserDeletedEvent);
  }
}
