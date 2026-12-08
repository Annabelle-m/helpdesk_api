import type { DataSource } from "typeorm";
import type { Router } from "express";

import { createLogger } from "../shared/infrastructure/logging/pino-logger";
import { InMemoryEventBus } from "../shared/infrastructure/events/in-memory-event-bus";
import { NodemailerMailer, type MailConfig } from "../shared/infrastructure/mail/nodemailer-mailer";
import { MailDelivery } from "../modules/notifications/application/mail-delivery";
import { AccountNotifier } from "../modules/notifications/application/account-notifier";
import { TicketNotifier } from "../modules/notifications/application/ticket-notifier";
import { BcryptPasswordHasher } from "../shared/infrastructure/security/bcrypt-password-hasher";

import { TypeOrmUserRepository } from "../modules/users/infrastructure/persistence/typeorm-user.repository";
import { CreateUserUseCase } from "../modules/users/application/use-cases/create-user.use-case";
import { GetUserUseCase } from "../modules/users/application/use-cases/get-user.use-case";
import { ListUsersUseCase } from "../modules/users/application/use-cases/list-users.use-case";
import { UpdateUserUseCase } from "../modules/users/application/use-cases/update-user.use-case";
import { RegisterUserUseCase } from "../modules/users/application/use-cases/register-user.use-case";
import { DeleteUserUseCase } from "../modules/users/application/use-cases/delete-user.use-case";
import { GetPermissionCatalogUseCase } from "../modules/users/application/use-cases/get-permission-catalog.use-case";
import { PermissionController } from "../modules/users/presentation/http/permission.controller";
import { createPermissionRouter } from "../modules/users/presentation/http/permission.routes";
import { UserController } from "../modules/users/presentation/http/user.controller";
import { createUserRouter } from "../modules/users/presentation/http/user.routes";

import { TypeOrmPasswordResetTokenRepository } from "../modules/auth/infrastructure/persistence/typeorm-password-reset-token.repository";
import { CryptoResetTokenService } from "../modules/auth/infrastructure/security/crypto-reset-token.service";
import { RequestPasswordResetUseCase } from "../modules/auth/application/use-cases/request-password-reset.use-case";
import { ResetPasswordUseCase } from "../modules/auth/application/use-cases/reset-password.use-case";
import { TypeOrmRefreshTokenRepository } from "../modules/auth/infrastructure/persistence/typeorm-refresh-token.repository";
import { JwtTokenService } from "../modules/auth/infrastructure/security/jwt-token.service";
import { LoginUseCase } from "../modules/auth/application/use-cases/login.use-case";
import { RefreshTokensUseCase } from "../modules/auth/application/use-cases/refresh-tokens.use-case";
import { LogoutUseCase } from "../modules/auth/application/use-cases/logout.use-case";
import { ChangePasswordUseCase } from "../modules/auth/application/use-cases/change-password.use-case";
import { SessionIssuer } from "../modules/auth/application/services/session-issuer.service";
import { RevokeSessionsOnUserDeactivated } from "../modules/auth/application/handlers/revoke-sessions-on-user-deactivated.handler";
import { ReleaseTicketsOnUserDeleted } from "../modules/tickets/application/handlers/release-tickets-on-user-deleted.handler";
import { AuthenticateUseCase } from "../modules/auth/application/use-cases/authenticate.use-case";
import { GetCurrentUserUseCase } from "../modules/auth/application/use-cases/get-current-user.use-case";
import { AuthController } from "../modules/auth/presentation/http/auth.controller";
import { createAuthRouter } from "../modules/auth/presentation/http/auth.routes";
import { createAuthenticateMiddleware } from "../modules/auth/presentation/http/authenticate.middleware";

import { TypeOrmHistoryRepository } from "../modules/histories/infrastructure/persistence/typeorm-history.repository";
import { ListTicketHistoryUseCase } from "../modules/histories/application/use-cases/list-ticket-history.use-case";
import { HistoryController } from "../modules/histories/presentation/http/history.controller";
import { createHistoryRouter } from "../modules/histories/presentation/http/history.routes";

import { TypeOrmTicketRepository } from "../modules/tickets/infrastructure/persistence/typeorm-ticket.repository";
import { TicketAccessService } from "../modules/tickets/application/services/ticket-access.service";
import { TicketViewAssembler } from "../modules/tickets/application/services/ticket-view-assembler.service";
import { TicketHistoryRecorder } from "../modules/tickets/application/services/ticket-history-recorder.service";
import { CreateTicketUseCase } from "../modules/tickets/application/use-cases/create-ticket.use-case";
import { ListTicketsUseCase } from "../modules/tickets/application/use-cases/list-tickets.use-case";
import { GetTicketUseCase } from "../modules/tickets/application/use-cases/get-ticket.use-case";
import { SearchTicketsUseCase } from "../modules/tickets/application/use-cases/search-tickets.use-case";
import { ListAssignedTicketsUseCase } from "../modules/tickets/application/use-cases/list-assigned-tickets.use-case";
import { UpdateTicketUseCase } from "../modules/tickets/application/use-cases/update-ticket.use-case";
import { AssignTicketUseCase } from "../modules/tickets/application/use-cases/assign-ticket.use-case";
import { DeleteTicketUseCase } from "../modules/tickets/application/use-cases/delete-ticket.use-case";
import { TicketController } from "../modules/tickets/presentation/http/ticket.controller";
import { createTicketRouter } from "../modules/tickets/presentation/http/ticket.routes";

import { TypeOrmCommentRepository } from "../modules/comments/infrastructure/persistence/typeorm-comment.repository";
import { CreateCommentUseCase } from "../modules/comments/application/use-cases/create-comment.use-case";
import { ListTicketCommentsUseCase } from "../modules/comments/application/use-cases/list-ticket-comments.use-case";
import { UpdateCommentUseCase } from "../modules/comments/application/use-cases/update-comment.use-case";
import { DeleteCommentUseCase } from "../modules/comments/application/use-cases/delete-comment.use-case";
import { CommentController } from "../modules/comments/presentation/http/comment.controller";
import { createCommentRouter } from "../modules/comments/presentation/http/comment.routes";

import type { EventHandlers } from "./register-event-listeners";
import type { JwtConfig } from "../modules/auth/infrastructure/security/jwt-token.service";

export interface Container {
  eventBus: InMemoryEventBus;
  handlers: EventHandlers;
  routers: {
    tickets: Router;
    users: Router;
    permissions: Router;
    auth: Router;
    comments: Router;
    histories: Router;
  };
}

export interface ContainerOptions {
  jwt: JwtConfig;
  mail: MailConfig;
  webUrl: string;
  passwordResetTtlMs: number;
}

export function buildContainer(dataSource: DataSource, { jwt: jwtConfig, mail, webUrl, passwordResetTtlMs }: ContainerOptions): Container {
  const eventBus = new InMemoryEventBus();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(jwtConfig);
  const mailer = new NodemailerMailer(mail);

  const userRepository = new TypeOrmUserRepository(dataSource);
  const refreshTokenRepository = new TypeOrmRefreshTokenRepository(dataSource);
  const passwordResetTokenRepository = new TypeOrmPasswordResetTokenRepository(dataSource);
  const resetTokenService = new CryptoResetTokenService();
  const ticketRepository = new TypeOrmTicketRepository(dataSource);
  const commentRepository = new TypeOrmCommentRepository(dataSource);
  const historyRepository = new TypeOrmHistoryRepository(dataSource);

  const mailDelivery = new MailDelivery(userRepository, mailer, createLogger("notifications"));
  const notifier = new TicketNotifier(mailDelivery, userRepository, ticketRepository, webUrl);
  const accountNotifier = new AccountNotifier(mailDelivery, userRepository, webUrl, passwordResetTtlMs);

  const ticketAccess = new TicketAccessService(ticketRepository);
  const historyRecorder = new TicketHistoryRecorder(historyRepository);
  const ticketView = new TicketViewAssembler(userRepository);

  const sessionIssuer = new SessionIssuer(refreshTokenRepository, tokenService);
  const authenticateUseCase = new AuthenticateUseCase(tokenService, userRepository);
  const authenticate = createAuthenticateMiddleware(authenticateUseCase);

  const authController = new AuthController({
    login: new LoginUseCase(userRepository, sessionIssuer, passwordHasher),
    refreshTokens: new RefreshTokensUseCase(userRepository, refreshTokenRepository, tokenService),
    logout: new LogoutUseCase(refreshTokenRepository, tokenService),
    getCurrentUser: new GetCurrentUserUseCase(userRepository),
    register: new RegisterUserUseCase(userRepository, passwordHasher, eventBus),
    changePassword: new ChangePasswordUseCase(userRepository, refreshTokenRepository, sessionIssuer, passwordHasher),
    requestPasswordReset: new RequestPasswordResetUseCase(userRepository, passwordResetTokenRepository, resetTokenService, eventBus, passwordResetTtlMs),
    resetPassword: new ResetPasswordUseCase(userRepository, passwordResetTokenRepository, refreshTokenRepository, resetTokenService, passwordHasher, eventBus)
  });

  const userController = new UserController({
    createUser: new CreateUserUseCase(userRepository, passwordHasher, eventBus),
    getUser: new GetUserUseCase(userRepository),
    listUsers: new ListUsersUseCase(userRepository),
    updateUser: new UpdateUserUseCase(userRepository, eventBus),
    deleteUser: new DeleteUserUseCase(userRepository, eventBus)
  });

  const ticketController = new TicketController({
    createTicket: new CreateTicketUseCase(ticketRepository, userRepository, historyRepository, eventBus, ticketView),
    listTickets: new ListTicketsUseCase(ticketRepository, ticketView),
    getTicket: new GetTicketUseCase(ticketAccess, ticketView),
    searchTickets: new SearchTicketsUseCase(ticketRepository, ticketView),
    listAssignedTickets: new ListAssignedTicketsUseCase(ticketRepository, ticketView),
    updateTicket: new UpdateTicketUseCase(ticketRepository, ticketAccess, historyRecorder, eventBus, ticketView),
    assignTicket: new AssignTicketUseCase(ticketRepository, userRepository, ticketAccess, historyRecorder, eventBus, ticketView),
    deleteTicket: new DeleteTicketUseCase(ticketRepository, commentRepository, historyRepository, ticketAccess, eventBus)
  });

  const commentController = new CommentController({
    createComment: new CreateCommentUseCase(commentRepository, ticketAccess, historyRepository, eventBus),
    listTicketComments: new ListTicketCommentsUseCase(commentRepository, ticketAccess),
    updateComment: new UpdateCommentUseCase(commentRepository),
    deleteComment: new DeleteCommentUseCase(commentRepository)
  });

  const historyController = new HistoryController({
    listTicketHistory: new ListTicketHistoryUseCase(ticketAccess, historyRepository)
  });

  return {
    eventBus,
    handlers: {
      notifier,
      accountNotifier,
      revokeSessions: new RevokeSessionsOnUserDeactivated(refreshTokenRepository),
      releaseTickets: new ReleaseTicketsOnUserDeleted(ticketRepository)
    },
    routers: {
      tickets: createTicketRouter(ticketController, authenticate),
      users: createUserRouter(userController, authenticate),
      permissions: createPermissionRouter(new PermissionController(new GetPermissionCatalogUseCase()), authenticate),
      auth: createAuthRouter(authController, authenticate),
      comments: createCommentRouter(commentController, authenticate),
      histories: createHistoryRouter(historyController, authenticate)
    }
  };
}
