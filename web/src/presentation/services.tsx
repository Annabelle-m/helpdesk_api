import { createContext, useContext, type ReactNode } from "react";
import type { ChangePasswordUseCase, LoginUseCase, LogoutUseCase, RegisterUseCase, RequestPasswordResetUseCase, ResetPasswordUseCase, RestoreSessionUseCase } from "../application/use-cases/auth.use-cases";
import type {
  AssignTicketUseCase, CreateTicketUseCase, DeleteTicketUseCase, GetTicketUseCase,
  GetTicketStatsUseCase, ListAssignedTicketsUseCase, ListTicketHistoryUseCase, SearchTicketsUseCase, UpdateTicketUseCase
} from "../application/use-cases/ticket.use-cases";
import type { AddCommentUseCase, DeleteCommentUseCase, ListCommentsUseCase } from "../application/use-cases/comment.use-cases";
import type { CreateUserUseCase, DeleteUserUseCase, ListUsersUseCase, UpdateUserUseCase } from "../application/use-cases/user.use-cases";
import type { LoadPermissionCatalogUseCase } from "../application/use-cases/permission.use-cases";

export interface Services {
  login: LoginUseCase;
  logout: LogoutUseCase;
  restoreSession: RestoreSessionUseCase;
  register: RegisterUseCase;
  changePassword: ChangePasswordUseCase;
  requestPasswordReset: RequestPasswordResetUseCase;
  resetPassword: ResetPasswordUseCase;
  searchTickets: SearchTicketsUseCase;
  getTicketStats: GetTicketStatsUseCase;
  listAssignedTickets: ListAssignedTicketsUseCase;
  getTicket: GetTicketUseCase;
  createTicket: CreateTicketUseCase;
  updateTicket: UpdateTicketUseCase;
  assignTicket: AssignTicketUseCase;
  deleteTicket: DeleteTicketUseCase;
  listTicketHistory: ListTicketHistoryUseCase;
  listComments: ListCommentsUseCase;
  addComment: AddCommentUseCase;
  deleteComment: DeleteCommentUseCase;
  listUsers: ListUsersUseCase;
  createUser: CreateUserUseCase;
  updateUser: UpdateUserUseCase;
  deleteUser: DeleteUserUseCase;
  loadPermissionCatalog: LoadPermissionCatalogUseCase;
}

const ServicesContext = createContext<Services | null>(null);

export const ServicesProvider = ({ services, children }: { services: Services; children: ReactNode }) => (
  <ServicesContext.Provider value={services}>{children}</ServicesContext.Provider>
);

export const useServices = (): Services => {
  const services = useContext(ServicesContext);
  if (!services) throw new Error("ServicesProvider manquant");
  return services;
};
