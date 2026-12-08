import type { Logger } from "../../../shared/application/ports/logger.port";
import type { Mailer } from "../../../shared/application/ports/mailer.port";
import type { UserRepository } from "../../users/application/ports/user.repository";
import { buildMail, type MailContent } from "./mail-templates";

/** Envoi d'un mail à un utilisateur connu : un échec est loggé, jamais propagé. */
export class MailDelivery {
  constructor(
    private readonly users: UserRepository,
    private readonly mailer: Mailer,
    private readonly logger: Logger
  ) {}

  async deliver(userId: string, build: () => MailContent): Promise<void> {
    try {
      const user = await this.users.findById(userId);
      if (user) await this.mailer.send(buildMail(user.email, build()));
    } catch (error) {
      this.logger.error("Envoi de mail impossible", { userId, error });
    }
  }

  async nameOf(userId: string): Promise<string> {
    return (await this.users.findById(userId))?.name ?? "Quelqu'un";
  }
}
