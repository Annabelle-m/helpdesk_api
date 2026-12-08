import { describe, expect, it, vi } from "vitest";
import { AccountNotifier, formatDuration } from "./account-notifier";
import { MailDelivery } from "./mail-delivery";
import { buildMail } from "./mail-templates";

const userDto = { id: "u1", name: "Ada", email: "ada@x.fr", role: "USER", active: false, permissions: "1", customPermissions: false, createdAt: new Date(), updatedAt: new Date() } as never;

function setup() {
  const sent: { to: string; subject: string; text: string; html: string }[] = [];
  const stored = { id: "u1", name: "Ada", email: "ada@x.fr", active: true, permissions: { has: () => false } };
  const users = { findById: vi.fn().mockResolvedValue(stored), findAll: vi.fn().mockResolvedValue([]) };
  const mailer = { send: vi.fn(async (m) => void sent.push(m)) };
  const logger = { info: vi.fn(), warn: vi.fn(), error: vi.fn() };
  const notifier = new AccountNotifier(new MailDelivery(users as never, mailer, logger), users as never, "https://app.test", 3_600_000);
  return { notifier, sent };
}

describe("AccountNotifier", () => {
  it("inscription : confirme la demande et annonce un mail à l'activation", async () => {
    const { notifier, sent } = setup();
    await notifier.onUserRegistered({ name: "user.registered", payload: { user: userDto } });
    expect(sent[0].to).toBe("ada@x.fr");
    expect(sent[0].text).toMatch(/bien reçu/);
    expect(sent[0].text).toMatch(/prévenu\(e\) par email dès que votre compte sera actif/);
  });

  it("activation : explique le « Mot de passe oublié »", async () => {
    const { notifier, sent } = setup();
    await notifier.onUserActivated({ name: "user.activated", payload: { user: userDto, byId: "u1" } });
    expect(sent[0].text).toMatch(/Mot de passe oublié/);
    expect(sent[0].text).toContain("https://app.test/#/forgot-password");
  });

  it("mot de passe oublié : lien avec jeton, validité et mise en garde", async () => {
    const { notifier, sent } = setup();
    await notifier.onPasswordResetRequested({ name: "auth.password-reset-requested", payload: { user: userDto, token: "a+b/c", expiresAt: new Date() } });
    expect(sent[0].text).toContain("https://app.test/#/reset-password?token=a%2Bb%2Fc");
    expect(sent[0].text).toMatch(/1 heure/);
    expect(sent[0].html).toMatch(/ignorez ce message/);
  });
});

describe("mail template", () => {
  it("échappe le HTML des contenus dynamiques", () => {
    const mail = buildMail("a@b.fr", { subject: "s", headline: "<script>x</script>", cta: { label: "Go", url: "https://x/?a=1&b=2" } });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).toContain("&amp;b=2");
  });

  it("formatDuration", () => {
    expect([formatDuration(3_600_000), formatDuration(900_000), formatDuration(7_200_000), formatDuration(86_400_000)]).toEqual(["1 heure", "15 minutes", "2 heures", "1 jour"]);
  });
});
