import type { MailMessage } from "../../../shared/application/ports/mailer.port";

const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export type MailTone = "info" | "success" | "security" | "pending";

export interface MailStep {
  label: string;
  state: "done" | "current" | "todo";
}

export interface MailContent {
  subject: string;
  /** Grand titre du mail (facultatif). */
  title?: string;
  /** Phrase d'accroche (salutation, résumé de l'événement). */
  headline: string;
  paragraphs?: string[];
  ticketTitle?: string;
  details?: string[];
  steps?: MailStep[];
  quote?: string;
  cta?: { label: string; url: string };
  /** Encadré d'information (sécurité, délai de validité…). */
  note?: string;
  tone?: MailTone;
  footer?: string;
}

const TONES: Record<MailTone, { color: string; soft: string; glyph: string }> = {
  info: { color: "#ff5a1f", soft: "#fff1ea", glyph: "&#9993;" },
  success: { color: "#16a34a", soft: "#e8f8ee", glyph: "&#10003;" },
  security: { color: "#2563eb", soft: "#e8f0ff", glyph: "&#128274;" },
  pending: { color: "#d97706", soft: "#fef3c7", glyph: "&#9203;" }
};

const STEP_STYLE = {
  done: { dot: "#16a34a", mark: "&#10003;", text: "#0f172a", weight: "500" },
  current: { dot: "#d97706", mark: "&hellip;", text: "#0f172a", weight: "700" },
  todo: { dot: "#cbd5e1", mark: "", text: "#94a3b8", weight: "500" }
} as const;

const FONT = "-apple-system,'Segoe UI',Helvetica,Arial,sans-serif";

export function buildMail(to: string, c: MailContent): MailMessage {
  const tone = TONES[c.tone ?? "info"];

  const text = [
    c.title ?? "",
    c.headline,
    ...(c.paragraphs ?? []),
    c.ticketTitle ? `Ticket : ${c.ticketTitle}` : "",
    ...(c.steps ?? []).map((s) => `  [${s.state === "done" ? "x" : " "}] ${s.label}`),
    ...(c.details ?? []).map((d) => `  - ${d}`),
    c.quote ? `\n« ${c.quote} »\n` : "",
    c.cta ? `${c.cta.label} : ${c.cta.url}` : "",
    c.note ? `\n${c.note}` : "",
    "\n— L'équipe Helpdesk"
  ].filter(Boolean).join("\n");

  const row = (inner: string, pad = "0 36px 16px") => `<tr><td style="padding:${pad}">${inner}</td></tr>`;

  const steps = c.steps?.length
    ? row(
        `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8fafc;border:1px solid #e6e9ef;border-radius:12px"><tr><td style="padding:14px 18px">
          ${c.steps.map((s) => {
            const st = STEP_STYLE[s.state];
            return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0"><tr>
              <td width="24" height="24" align="center" style="width:24px;height:24px;border-radius:12px;background:${st.dot};color:#fff;font-size:12px;font-weight:700;line-height:24px">${st.mark}</td>
              <td style="padding-left:12px;font-size:14px;color:${st.text};font-weight:${st.weight}">${escapeHtml(s.label)}</td></tr></table>`;
          }).join("")}
        </td></tr></table>`
      )
    : "";

  const details = c.details?.length
    ? row(`<ul style="margin:0;padding-left:18px;line-height:1.8;font-size:14px;color:#334155">${c.details.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>`)
    : "";

  const cta = c.cta
    ? row(
        `<a href="${escapeHtml(c.cta.url)}" style="display:inline-block;background:${tone.color};color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:13px 26px;border-radius:10px">${escapeHtml(c.cta.label)}</a>
         <p style="margin:14px 0 0;font-size:12px;line-height:1.5;color:#94a3b8">Le bouton ne fonctionne pas ? Copiez ce lien dans votre navigateur :<br><a href="${escapeHtml(c.cta.url)}" style="color:#64748b;word-break:break-all">${escapeHtml(c.cta.url)}</a></p>`,
        "4px 36px 24px"
      )
    : "";

  const note = c.note
    ? row(`<div style="background:${tone.soft};border-left:3px solid ${tone.color};border-radius:8px;padding:12px 16px;font-size:13px;line-height:1.55;color:#334155">${escapeHtml(c.note)}</div>`, "0 36px 28px")
    : "";

  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(c.subject)}</title></head>
<body style="margin:0;padding:0;background:#f1f3f7;font-family:${FONT};color:#334155">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(c.headline)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f3f7"><tr><td align="center" style="padding:32px 16px">
    <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="width:100%;max-width:560px">
      <tr><td style="padding:0 4px 16px;font-size:16px;font-weight:700;color:#0f172a;letter-spacing:-.01em">
        <span style="display:inline-block;width:26px;height:26px;border-radius:8px;background:#ff5a1f;color:#fff;text-align:center;line-height:26px;font-size:14px;vertical-align:middle;margin-right:10px">&#9776;</span><span style="vertical-align:middle">Helpdesk</span>
      </td></tr>
      <tr><td style="background:#ffffff;border:1px solid #e6e9ef;border-radius:16px;overflow:hidden">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          <tr><td height="5" style="height:5px;background:${tone.color};font-size:0;line-height:0">&nbsp;</td></tr>
          <tr><td style="padding:32px 36px 8px">
            <div style="width:48px;height:48px;border-radius:14px;background:${tone.soft};color:${tone.color};text-align:center;line-height:48px;font-size:22px;font-weight:700">${tone.glyph}</div>
          </td></tr>
          ${c.title ? row(`<h1 style="margin:8px 0 0;font-size:24px;line-height:1.25;font-weight:700;color:#0f172a;letter-spacing:-.02em">${escapeHtml(c.title)}</h1>`, "8px 36px 4px") : ""}
          ${row(`<p style="margin:0;font-size:16px;line-height:1.6;color:#0f172a">${escapeHtml(c.headline)}</p>`, "8px 36px 14px")}
          ${(c.paragraphs ?? []).map((p) => row(`<p style="margin:0;font-size:15px;line-height:1.65;color:#475569">${escapeHtml(p)}</p>`, "0 36px 14px")).join("")}
          ${c.ticketTitle ? row(`<div style="font-size:19px;font-weight:650;color:#0f172a;border-left:3px solid ${tone.color};padding-left:12px">${escapeHtml(c.ticketTitle)}</div>`) : ""}
          ${steps}
          ${details}
          ${c.quote ? row(`<div style="border-left:3px solid #e6e9ef;padding:4px 0 4px 14px;color:#475569;white-space:pre-wrap;font-size:14px;line-height:1.6">${escapeHtml(c.quote)}</div>`) : ""}
          ${cta}
          ${note}
        </table>
      </td></tr>
      <tr><td align="center" style="padding:20px 12px 0;font-size:12px;line-height:1.6;color:#94a3b8">
        ${escapeHtml(c.footer ?? "Vous recevez ce message car vous êtes concerné par ce ticket.")}<br>
        &copy; Helpdesk
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;

  return { to, subject: c.subject, text, html };
}
