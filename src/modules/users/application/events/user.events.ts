import type { ApplicationEvent } from "../../../../shared/application/ports/event-publisher.port";
import type { UserDTO } from "../dtos/user.dto";

export type UserCreatedEvent = ApplicationEvent<"user.created", { user: UserDTO; createdById: string }>;

export type UserRegisteredEvent = ApplicationEvent<"user.registered", { user: UserDTO }>;

export type UserActivatedEvent = ApplicationEvent<"user.activated", { user: UserDTO; byId: string }>;
export type UserDeactivatedEvent = ApplicationEvent<"user.deactivated", { user: UserDTO; byId: string }>;
export type UserDeletedEvent = ApplicationEvent<"user.deleted", { userId: string; byId: string }>;
