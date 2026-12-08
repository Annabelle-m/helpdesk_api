import type { ApplicationEvent } from "../../../../shared/application/ports/event-publisher.port";
import type { UserDTO } from "../../../users/application/dtos/user.dto";

export type PasswordResetRequestedEvent = ApplicationEvent<
  "auth.password-reset-requested",
  { user: UserDTO; token: string; expiresAt: Date }
>;

export type PasswordResetCompletedEvent = ApplicationEvent<
  "auth.password-reset-completed",
  { user: UserDTO }
>;
