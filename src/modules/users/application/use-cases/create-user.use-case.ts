import { assertCan, type Actor, type UserRole } from "../../../../shared/domain/actor";
import { InsufficientPermissionsError } from "../../../../shared/domain/errors/insufficient-permissions.error";
import { Permission, PermissionSet } from "../../../../shared/domain/permissions";
import { permissionsForRole } from "../../../../shared/domain/role-permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { PasswordHasher } from "../../../../shared/application/ports/password-hasher.port";
import { EmailAlreadyUsedError } from "../../domain/user.errors";
import type { UserRepository } from "../ports/user.repository";
import { toUserDTO, type UserDTO } from "../dtos/user.dto";
import type { UserCreatedEvent } from "../events/user.events";

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
  role?: UserRole;
  permissions?: string | null;
  active?: boolean;
  actor: Actor;
}

export class CreateUserUseCase implements UseCase<CreateUserInput, UserDTO> {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly events: EventPublisher
  ) {}

  async execute({ name, email, password, role = "USER", permissions, active = true, actor }: CreateUserInput): Promise<UserDTO> {
    assertCan(actor, Permission.USER_CREATE);

    const customPermissions = permissions ? PermissionSet.parse(permissions) : null;

    if (role !== "USER" || customPermissions) {
      assertCan(actor, Permission.USER_MANAGE_PERMISSIONS);
      if (!(customPermissions ?? permissionsForRole(role)).isSubsetOf(actor.permissions)) {
        throw new InsufficientPermissionsError();
      }
    }

    if (await this.users.findByEmail(email)) {
      throw new EmailAlreadyUsedError();
    }

    const user = toUserDTO(
      await this.users.create({
        name,
        email,
        passwordHash: await this.passwordHasher.hash(password),
        role,
        active,
        customPermissions
      })
    );

    this.events.publish({
      name: "user.created",
      payload: { user, createdById: actor.id }
    } satisfies UserCreatedEvent);

    return user;
  }
}
