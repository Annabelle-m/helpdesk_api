import type { Request, Response } from "express";
import { ApiResponse } from "../../../../shared/presentation/http/api-response";
import type { GetPermissionCatalogUseCase } from "../../application/use-cases/get-permission-catalog.use-case";

export class PermissionController {
  constructor(private readonly getCatalog: GetPermissionCatalogUseCase) {}

  catalog = async (_req: Request, res: Response) =>
    res.status(200).json(ApiResponse.data(await this.getCatalog.execute()));
}
