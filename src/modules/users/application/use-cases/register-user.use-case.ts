import type { UseCase } from "../../../../shared/application/use-case";
import type { EventPublisher } from "../../../../shared/application/ports/event-publisher.port";
import type { PasswordHasher } from "../../../../shared/application/ports/password-hasher.port";
import { EmailAlreadyUsedError } from "../../domain/user.errors";
import type { UserRepository } from "../ports/user.repository";
import { toUserDTO } from "../dtos/user.dto";
import type { UserRegisteredEvent } from "../events/user.events";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export class RegisterUserUseCase implements UseCase<RegisterUserInput, void> {
  constructor(
    private readonly users: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly events: EventPublisher
  ) {}

  async execute({ name, email, password }: RegisterUserInput): Promise<void> {
    if (await this.users.findByEmail(email)) {
      throw new EmailAlreadyUsedError();
    }

    const user = toUserDTO(
      await this.users.create({
        name,
        email,
        passwordHash: await this.passwordHasher.hash(password),
        role: "USER",
        active: false
      })
    );

    this.events.publish({ name: "user.registered", payload: { user } } satisfies UserRegisteredEvent);
  }
}
