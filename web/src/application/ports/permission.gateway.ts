import type { PermissionCatalog } from "../../domain/permissions";

export interface PermissionGateway {
  catalog(): Promise<PermissionCatalog>;
}
