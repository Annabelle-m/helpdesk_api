import { Permission } from "../../../shared/domain/permissions";
import type { UserRepository } from "../../users/application/ports/user.repository";
import type { TicketRepository } from "../../tickets/application/ports/ticket.repository";
import type {
  TicketAssignedEvent, TicketCreatedEvent, TicketUpdatedEvent
} from "../../tickets/application/events/ticket.events";
import type { CommentCreatedEvent } from "../../comments/application/events/comment.events";
import type { TicketDTO } from "../../tickets/application/dtos/ticket.dto";
import { CATEGORY_LABEL, PRIORITY_LABEL, STATUS_LABEL } from "./labels";
import type { MailContent } from "./mail-templates";
import type { MailDelivery } from "./mail-delivery";

type Audience = Pick<TicketDTO, "creatorId" | "assignedToId">;

export class TicketNotifier {
  constructor(
    private readonly mail: MailDelivery,
    private readonly users: UserRepository,
    private readonly tickets: TicketRepository,
    private readonly webUrl: string
  ) {}

  async onTicketCreated({ payload: { ticket, userId } }: TicketCreatedEvent): Promise<void> {
    const actor = await this.mail.nameOf(userId);
    const sent = new Set<string>();
    const once = (id: string, content: () => MailContent) => {
      if (sent.has(id)) return Promise.resolve();
      sent.add(id);
      return this.mail.deliver(id, content);
    };

    if (ticket.assignedToId && ticket.assignedToId !== userId) {
      await once(ticket.assignedToId, () => this.ticketMail(ticket, `${actor} vous a assigné un nouveau ticket.`, {
        subject: `Ticket assigné`,
        details: this.summary(ticket)
      }));
    }

    for (const admin of (await this.users.findAll()).filter((u) => u.active && u.id !== userId && u.permissions.has(Permission.TICKET_ASSIGN))) {
      await once(admin.id, () => this.ticketMail(ticket, `${actor} a ouvert un nouveau ticket.`, {
        subject: `Nouveau ticket`,
        details: this.summary(ticket)
      }));
    }

    await once(ticket.creatorId, () => this.ticketMail(ticket, "Votre demande a bien été enregistrée.", {
      subject: `Ticket créé`,
      details: this.summary(ticket)
    }));
  }

  async onTicketAssigned({ payload: { previousTicket, ticket, assignedToId, userId } }: TicketAssignedEvent): Promise<void> {
    const actor = await this.mail.nameOf(userId);
    const previousId = previousTicket.assignedToId;
    if (previousId === assignedToId) return;

    if (assignedToId && assignedToId !== userId) {
      await this.mail.deliver(assignedToId, () => this.ticketMail(ticket, `${actor} vous a assigné un ticket.`, {
        subject: "Ticket assigné"
      }));
    }

    if (previousId && previousId !== userId) {
      await this.mail.deliver(previousId, () => this.ticketMail(ticket, `${actor} vous a retiré ce ticket.`, {
        subject: "Ticket réassigné"
      }));
    }

    if (ticket.creatorId !== userId && ticket.creatorId !== assignedToId && ticket.creatorId !== previousId) {
      const assignee = assignedToId ? await this.mail.nameOf(assignedToId) : null;
      await this.mail.deliver(ticket.creatorId, () => this.ticketMail(
        ticket,
        assignee ? `Votre ticket est pris en charge par ${assignee}.` : "Votre ticket n'est plus assigné.",
        { subject: assignee ? "Ticket pris en charge" : "Ticket non assigné" }
      ));
    }
  }

  async onTicketUpdated({ payload: { previousTicket, ticket, userId } }: TicketUpdatedEvent): Promise<void> {
    const changes = this.diff(previousTicket, ticket);
    const statusChanged = previousTicket.status !== ticket.status;
    if (changes.length === 0 && !statusChanged) return;

    const actor = await this.mail.nameOf(userId);
    const closing = ticket.status === "CLOSED";
    const resolved = ticket.status === "RESOLVED";

    let headline: string;
    let subject: string;
    if (statusChanged && closing) { headline = `${actor} a fermé le ticket.`; subject = "Ticket fermé"; }
    else if (statusChanged && resolved) { headline = `${actor} a marqué le ticket comme résolu.`; subject = "Ticket résolu"; }
    else if (statusChanged && changes.length === 0) {
      headline = `${actor} a passé le statut à « ${STATUS_LABEL[ticket.status]} ».`;
      subject = `Statut : ${STATUS_LABEL[ticket.status]}`;
    } else { headline = `${actor} a modifié le ticket.`; subject = "Ticket modifié"; }

    const details = [...changes];
    if (statusChanged && changes.length > 0) {
      details.unshift(`Statut : ${STATUS_LABEL[previousTicket.status]} → ${STATUS_LABEL[ticket.status]}`);
    }

    for (const id of this.audience(ticket, userId)) {
      await this.mail.deliver(id, () => this.ticketMail(ticket, headline, { subject, details }));
    }
  }

  async onCommentCreated({ payload: { comment, ticketId, userId } }: CommentCreatedEvent): Promise<void> {
    const ticket = await this.tickets.findById(ticketId);
    if (!ticket) return;

    const actor = await this.mail.nameOf(userId);
    for (const id of this.audience(ticket, userId)) {
      await this.mail.deliver(id, () => ({
        subject: `[Helpdesk] Nouvelle réponse — ${ticket.title}`,
        headline: `${actor} a répondu sur le ticket.`,
        ticketTitle: ticket.title,
        quote: comment.content,
        cta: { label: "Voir la conversation", url: this.link(ticket.id) }
      }));
    }
  }

  private ticketMail(
    ticket: Pick<TicketDTO, "id" | "title">,
    headline: string,
    opts: { subject: string; details?: string[] }
  ): MailContent {
    return {
      subject: `[Helpdesk] ${opts.subject} — ${ticket.title}`,
      headline,
      ticketTitle: ticket.title,
      details: opts.details,
      cta: { label: "Ouvrir le ticket", url: this.link(ticket.id) }
    };
  }

  private summary(t: TicketDTO): string[] {
    return [`Priorité : ${PRIORITY_LABEL[t.priority]}`, `Catégorie : ${CATEGORY_LABEL[t.category]}`];
  }

  private diff(before: TicketDTO, after: TicketDTO): string[] {
    const lines: string[] = [];
    if (before.title !== after.title) lines.push(`Titre : « ${before.title} » → « ${after.title} »`);
    if (before.description !== after.description) lines.push("Description modifiée");
    if (before.priority !== after.priority) lines.push(`Priorité : ${PRIORITY_LABEL[before.priority]} → ${PRIORITY_LABEL[after.priority]}`);
    if (before.category !== after.category) lines.push(`Catégorie : ${CATEGORY_LABEL[before.category]} → ${CATEGORY_LABEL[after.category]}`);
    return lines;
  }

  private audience(ticket: Audience, actorId: string): string[] {
    return [...new Set([ticket.creatorId, ticket.assignedToId])].filter(
      (id): id is string => !!id && id !== actorId
    );
  }

  private link(ticketId: string): string {
    return `${this.webUrl}/#/tickets/${ticketId}`;
  }
}
