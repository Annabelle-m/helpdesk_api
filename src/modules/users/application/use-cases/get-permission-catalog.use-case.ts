import { USER_ROLES, type UserRole } from "../../../../shared/domain/actor";
import { PERMISSION_KEYS, Permission, type PermissionKey } from "../../../../shared/domain/permissions";
import { permissionsForRole } from "../../../../shared/domain/role-permissions";
import type { UseCase } from "../../../../shared/application/use-case";

const DESCRIPTIONS: Record<PermissionKey, { label: string; group: string }> = {
  TICKET_CREATE: { label: "Créer des tickets", group: "Tickets" },
  TICKET_VIEW_ALL: { label: "Voir tous les tickets", group: "Tickets" },
  TICKET_EDIT_ANY: { label: "Modifier n'importe quel ticket", group: "Tickets" },
  TICKET_CHANGE_STATUS_ANY: { label: "Changer le statut de n'importe quel ticket", group: "Tickets" },
  TICKET_ASSIGN: { label: "Assigner des tickets", group: "Tickets" },
  TICKET_DELETE: { label: "Supprimer des tickets", group: "Tickets" },
  COMMENT_DELETE_ANY: { label: "Supprimer n'importe quel message", group: "Discussion" },
  USER_VIEW_ALL: { label: "Voir tous les utilisateurs", group: "Utilisateurs" },
  USER_CREATE: { label: "Créer des utilisateurs", group: "Utilisateurs" },
  USER_UPDATE: { label: "Modifier et activer des utilisateurs", group: "Utilisateurs" },
  USER_DELETE: { label: "Supprimer des utilisateurs", group: "Utilisateurs" },
  USER_MANAGE_PERMISSIONS: { label: "Gérer les rôles et permissions", group: "Utilisateurs" }
};

export interface PermissionCatalogDTO {
  permissions: { key: PermissionKey; label: string; group: string; bit: string }[];
  rolePresets: Record<UserRole, string>;
}

export class GetPermissionCatalogUseCase implements UseCase<void, PermissionCatalogDTO> {
  async execute(): Promise<PermissionCatalogDTO> {
    return {
      permissions: PERMISSION_KEYS.map((key) => ({ key, ...DESCRIPTIONS[key], bit: Permission[key].toString() })),
      rolePresets: Object.fromEntries(
        USER_ROLES.map((role) => [role, permissionsForRole(role).toString()])
      ) as Record<UserRole, string>
    };
  }
}
