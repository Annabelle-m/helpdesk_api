export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export class ApiResponse {
  static data<T>(data: T) {
    return { success: true, data };
  }

  static paginated<T>(data: T[], pagination: Pagination) {
    return { success: true, data, pagination };
  }

  static message(message: string) {
    return { success: true, message };
  }
}
