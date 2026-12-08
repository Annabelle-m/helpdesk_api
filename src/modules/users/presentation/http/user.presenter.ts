import type { UserDTO } from "../../application/dtos/user.dto";

export class UserPresenter {
  static toHTTP(user: UserDTO) {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      active: user.active,
      permissions: user.permissions,
      customPermissions: user.customPermissions,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString()
    };
  }
}
