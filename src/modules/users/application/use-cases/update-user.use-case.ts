import { assertCan, type Actor, type UserRole } from "../../../../shared/domain/actor";
import { InsufficientPermissionsError } from "../../../../shared/domain/errors/insufficient-permissions.error";
import { Permission, PermissionSet } from "../../../../shared/domain/permissions";
import { permissionsForRole } from "../../../../shared/domain/role-permissions";
import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import { CannotModifyOwnAccountError, EmailAlreadyUsedError, UserNotFoundError } from "../../domain/user.errors";
import type { UserRepository } from "../ports/user.repository";
import { toUserDTO, type UserDTO } from "../dtos/user.dto";
import type { UserActivatedEvent, UserDeactivatedEvent } from "../events/user.events";

export interface UpdateUserInput {
  userId: string;
  changes: {
    name?: string;
    email?: string;
    role?: UserRole;
    active?: boolean;
    permissions?: string | null;
  };
  actor: Actor;
}

export class UpdateUserUseCase implements UseCase<UpdateUserInput, UserDTO> {
  constructor(
    private readonly users: UserRepository,
    private readonly events: EventPublisher
  ) {}

  async execute({ userId, changes, actor }: UpdateUserInput): Promise<UserDTO> {
    assertCan(actor, Permission.USER_UPDATE);

    const current = await this.users.findById(userId);
    if (!current) throw new UserNotFoundError();

    const roleChanges = changes.role !== undefined && changes.role !== current.role;
    const touchesAccess = roleChanges || changes.permissions !== undefined;

    if (touchesAccess) assertCan(actor, Permission.USER_MANAGE_PERMISSIONS);

    if (userId === actor.id && (touchesAccess || changes.active === false)) {
      throw new CannotModifyOwnAccountError();
    }

    let customPermissions: PermissionSet | null | undefined;
    if (changes.permissions !== undefined) {
      customPermissions = changes.permissions === null ? null : PermissionSet.parse(changes.permissions);
    } else if (roleChanges) {
      customPermissions = null;
    }

    if (touchesAccess) {
      const role = changes.role ?? current.role;
      const effective = (customPermissions === undefined ? current.customPermissions : customPermissions) ?? permissionsForRole(role);
      if (!effective.isSubsetOf(actor.permissions)) throw new InsufficientPermissionsError();
    }

    if (changes.email && changes.email !== current.email && (await this.users.findByEmail(changes.email))) {
      throw new EmailAlreadyUsedError();
    }

    const { permissions: _ignored, ...plain } = changes;
    const updated = await this.users.update(userId, {
      ...plain,
      ...(customPermissions === undefined ? {} : { customPermissions })
    });
    if (!updated) throw new UserNotFoundError();

    const user = toUserDTO(updated);

    if (!current.active && updated.active) {
      this.events.publish({ name: "user.activated", payload: { user, byId: actor.id } } satisfies UserActivatedEvent);
    } else if (current.active && !updated.active) {
      this.events.publish({ name: "user.deactivated", payload: { user, byId: actor.id } } satisfies UserDeactivatedEvent);
    }

    return user;
  }
}
