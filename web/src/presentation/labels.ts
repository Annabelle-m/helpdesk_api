import type { TicketCategory, TicketPriority, TicketStatus } from "../domain/ticket";

export const STATUS_LABEL: Record<TicketStatus, string> = {
  OPEN: "Ouvert",
  IN_PROGRESS: "En cours",
  RESOLVED: "Résolu",
  CLOSED: "Fermé"
};

export const PRIORITY_LABEL: Record<TicketPriority, string> = {
  LOW: "Basse",
  MEDIUM: "Moyenne",
  HIGH: "Haute",
  URGENT: "Urgente"
};

export const CATEGORY_LABEL: Record<TicketCategory, string> = {
  TECHNICAL: "Technique",
  BILLING: "Facturation",
  ACCOUNT: "Compte",
  OTHER: "Autre"
};

const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
const dateTime = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

export const formatDate = (d: Date) => date.format(d);
export const formatDateTime = (d: Date) => dateTime.format(d);
export const shortId = (id: string) => id.slice(0, 6);
