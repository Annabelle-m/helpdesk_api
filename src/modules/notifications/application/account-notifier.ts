import { Permission } from "../../../shared/domain/permissions";
import type { UserRepository } from "../../users/application/ports/user.repository";
import type {
  UserActivatedEvent, UserCreatedEvent, UserRegisteredEvent
} from "../../users/application/events/user.events";
import type {
  PasswordResetCompletedEvent, PasswordResetRequestedEvent
} from "../../auth/application/events/auth.events";
import type { MailDelivery } from "./mail-delivery";

export const formatDuration = (ms: number): string => {
  const minutes = Math.max(1, Math.round(ms / 60_000));
  if (minutes % 1440 === 0) return `${minutes / 1440} jour${minutes >= 2880 ? "s" : ""}`;
  if (minutes % 60 === 0) return `${minutes / 60} heure${minutes >= 120 ? "s" : ""}`;
  return `${minutes} minute${minutes > 1 ? "s" : ""}`;
};

/** Mails liés au cycle de vie d'un compte : inscription, activation, mot de passe. */
export class AccountNotifier {
  constructor(
    private readonly mail: MailDelivery,
    private readonly users: UserRepository,
    private readonly webUrl: string,
    private readonly resetTtlMs: number
  ) {}

  async onUserRegistered({ payload: { user } }: UserRegisteredEvent): Promise<void> {
    await this.mail.deliver(user.id, () => ({
      subject: "[Helpdesk] Votre demande de compte a bien été reçue",
      tone: "pending",
      title: "Demande bien reçue",
      headline: `Bonjour ${user.name}, nous avons bien reçu votre demande de création de compte.`,
      paragraphs: [
        "Un administrateur va l'examiner prochainement. Vous n'avez rien d'autre à faire : vous serez prévenu(e) par email dès que votre compte sera actif.",
        "Tant qu'il n'est pas activé, la connexion n'est pas possible."
      ],
      steps: [
        { label: "Demande reçue", state: "done" },
        { label: "Validation par un administrateur", state: "current" },
        { label: "Email de confirmation et première connexion", state: "todo" }
      ],
      footer: "Vous recevez ce message car une demande de compte a été faite avec votre adresse email."
    }));

    for (const admin of (await this.users.findAll()).filter((u) => u.active && u.permissions.has(Permission.USER_UPDATE))) {
      await this.mail.deliver(admin.id, () => ({
        subject: `[Helpdesk] Compte à activer — ${user.name}`,
        tone: "info",
        title: "Un compte attend votre validation",
        headline: `${user.name} (${user.email}) vient de demander un compte.`,
        paragraphs: ["Le compte reste inactif tant que vous ne l'avez pas activé."],
        cta: { label: "Gérer les utilisateurs", url: `${this.webUrl}/#/users` },
        footer: "Vous recevez ce message car vous pouvez gérer les utilisateurs."
      }));
    }
  }

  async onUserActivated({ payload: { user, byId } }: UserActivatedEvent): Promise<void> {
    const admin = await this.mail.nameOf(byId);
    await this.mail.deliver(user.id, () => ({
      subject: "[Helpdesk] Votre compte est activé",
      tone: "success",
      title: "Votre compte est actif",
      headline: `Bonjour ${user.name}, ${admin} vient d'activer votre compte Helpdesk.`,
      paragraphs: ["Pour vous connecter, commencez par définir votre mot de passe :"],
      steps: [
        { label: "Sur la page de connexion, cliquez sur « Mot de passe oublié ? »", state: "todo" },
        { label: `Saisissez votre adresse email (${user.email})`, state: "todo" },
        { label: "Ouvrez le lien reçu par email et choisissez votre mot de passe", state: "todo" }
      ],
      cta: { label: "Définir mon mot de passe", url: `${this.webUrl}/#/forgot-password` },
      footer: "Vous recevez ce message car votre compte Helpdesk vient d'être activé."
    }));
  }

  async onUserCreated({ payload: { user, createdById } }: UserCreatedEvent): Promise<void> {
    const creator = await this.mail.nameOf(createdById);
    await this.mail.deliver(user.id, () => ({
      subject: "[Helpdesk] Votre compte a été créé",
      tone: user.active ? "success" : "pending",
      title: "Bienvenue sur Helpdesk",
      headline: `Bonjour ${user.name}, ${creator} vous a créé un compte.`,
      details: [`Identifiant : ${user.email}`],
      paragraphs: user.active
        ? ["Votre compte est actif. Si vous ne connaissez pas encore votre mot de passe, utilisez « Mot de passe oublié ? » sur la page de connexion pour en choisir un."]
        : ["Votre compte sera utilisable dès qu'un administrateur l'aura activé ; vous serez prévenu(e) par email."],
      cta: user.active ? { label: "Se connecter", url: this.webUrl } : undefined,
      footer: "Vous recevez ce message car un compte a été créé avec votre adresse email."
    }));
  }

  async onPasswordResetRequested({ payload: { user, token } }: PasswordResetRequestedEvent): Promise<void> {
    const validity = formatDuration(this.resetTtlMs);
    await this.mail.deliver(user.id, () => ({
      subject: "[Helpdesk] Réinitialisation de votre mot de passe",
      tone: "security",
      title: "Réinitialiser votre mot de passe",
      headline: `Bonjour ${user.name}, une réinitialisation du mot de passe de votre compte a été demandée.`,
      paragraphs: ["Cliquez sur le bouton ci-dessous pour choisir un nouveau mot de passe."],
      cta: {
        label: "Choisir un nouveau mot de passe",
        url: `${this.webUrl}/#/reset-password?token=${encodeURIComponent(token)}`
      },
      note: `Ce lien est valable ${validity} et ne peut être utilisé qu'une seule fois. Si vous n'êtes pas à l'origine de cette demande, ignorez ce message : votre mot de passe actuel reste inchangé.`,
      footer: "Vous recevez ce message car une réinitialisation de mot de passe a été demandée pour votre compte."
    }));
  }

  async onPasswordResetCompleted({ payload: { user } }: PasswordResetCompletedEvent): Promise<void> {
    await this.mail.deliver(user.id, () => ({
      subject: "[Helpdesk] Votre mot de passe a été modifié",
      tone: "success",
      title: "Mot de passe modifié",
      headline: `Bonjour ${user.name}, votre mot de passe vient d'être modifié.`,
      paragraphs: ["Pour votre sécurité, vous avez été déconnecté(e) de tous vos appareils. Vous pouvez vous reconnecter avec votre nouveau mot de passe."],
      cta: { label: "Se connecter", url: this.webUrl },
      note: "Vous n'êtes pas à l'origine de ce changement ? Contactez immédiatement un administrateur.",
      footer: "Vous recevez ce message pour votre sécurité."
    }));
  }
}
