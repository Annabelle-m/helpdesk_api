import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./presentation/styles.css";

import { LocalStorageSessionStore } from "./infrastructure/local-storage-session-store";
import { HttpClient } from "./infrastructure/http-client";
import { HttpAuthGateway } from "./infrastructure/http-auth.gateway";
import { HttpTicketGateway } from "./infrastructure/http-ticket.gateway";
import { HttpCommentGateway } from "./infrastructure/http-comment.gateway";
import { HttpUserGateway } from "./infrastructure/http-user.gateway";
import { HttpPermissionGateway } from "./infrastructure/http-permission.gateway";
import { LoadPermissionCatalogUseCase } from "./application/use-cases/permission.use-cases";

import { ChangePasswordUseCase, LoginUseCase, LogoutUseCase, RegisterUseCase, RequestPasswordResetUseCase, ResetPasswordUseCase, RestoreSessionUseCase } from "./application/use-cases/auth.use-cases";
import {
  AssignTicketUseCase, CreateTicketUseCase, DeleteTicketUseCase, GetTicketUseCase,
  GetTicketStatsUseCase, ListAssignedTicketsUseCase, ListTicketHistoryUseCase, SearchTicketsUseCase, UpdateTicketUseCase
} from "./application/use-cases/ticket.use-cases";
import { AddCommentUseCase, DeleteCommentUseCase, ListCommentsUseCase } from "./application/use-cases/comment.use-cases";
import { CreateUserUseCase, DeleteUserUseCase, ListUsersUseCase, UpdateUserUseCase } from "./application/use-cases/user.use-cases";

import { ServicesProvider, type Services } from "./presentation/services";
import { AuthProvider } from "./presentation/auth-context";
import { App } from "./presentation/App";

const store = new LocalStorageSessionStore();
const http = new HttpClient("/api", store, () => window.dispatchEvent(new Event("helpdesk:session-expired")));

const auth = new HttpAuthGateway(http);
const tickets = new HttpTicketGateway(http);
const comments = new HttpCommentGateway(http);
const users = new HttpUserGateway(http);
const permissions = new HttpPermissionGateway(http);

const services: Services = {
  login: new LoginUseCase(auth, store),
  logout: new LogoutUseCase(auth, store),
  restoreSession: new RestoreSessionUseCase(auth, store),
  register: new RegisterUseCase(auth),
  changePassword: new ChangePasswordUseCase(auth, store),
  requestPasswordReset: new RequestPasswordResetUseCase(auth),
  resetPassword: new ResetPasswordUseCase(auth),
  searchTickets: new SearchTicketsUseCase(tickets),
  getTicketStats: new GetTicketStatsUseCase(tickets),
  listAssignedTickets: new ListAssignedTicketsUseCase(tickets),
  getTicket: new GetTicketUseCase(tickets),
  createTicket: new CreateTicketUseCase(tickets),
  updateTicket: new UpdateTicketUseCase(tickets),
  assignTicket: new AssignTicketUseCase(tickets),
  deleteTicket: new DeleteTicketUseCase(tickets),
  listTicketHistory: new ListTicketHistoryUseCase(tickets),
  listComments: new ListCommentsUseCase(comments),
  addComment: new AddCommentUseCase(comments),
  deleteComment: new DeleteCommentUseCase(comments),
  listUsers: new ListUsersUseCase(users),
  createUser: new CreateUserUseCase(users),
  updateUser: new UpdateUserUseCase(users),
  deleteUser: new DeleteUserUseCase(users),
  loadPermissionCatalog: new LoadPermissionCatalogUseCase(permissions)
};

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ServicesProvider services={services}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ServicesProvider>
  </StrictMode>
);
