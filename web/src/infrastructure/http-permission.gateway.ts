import type { PermissionGateway } from "../application/ports/permission.gateway";
import type { PermissionCatalog } from "../domain/permissions";
import type { HttpClient } from "./http-client";

export class HttpPermissionGateway implements PermissionGateway {
  constructor(private http: HttpClient) {}

  async catalog(): Promise<PermissionCatalog> {
    return (await this.http.get<PermissionCatalog>("/permissions")).data;
  }
}
