import type { PermissionCatalog } from "../../domain/permissions";
import type { PermissionGateway } from "../ports/permission.gateway";

export class LoadPermissionCatalogUseCase {
  constructor(private permissions: PermissionGateway) {}
  execute(): Promise<PermissionCatalog> { return this.permissions.catalog(); }
}
