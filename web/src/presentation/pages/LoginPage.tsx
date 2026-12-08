import { useEffect, useState, type FormEvent } from "react";
import { PASSWORD_HINT, PASSWORD_PATTERN } from "../../domain/password-policy";
import { PasswordChecklist } from "../components/PasswordChecklist";
import { PasswordInput } from "../components/PasswordInput";
import { useAuth } from "../auth-context";
import { useServices } from "../services";
import { ErrorNote } from "../components/Marks";
import { Icon } from "../components/Icon";

type Mode = "login" | "register" | "forgot" | "reset";

/** Les liens des mails pointent vers `#/forgot-password` et `#/reset-password?token=…`. */
const readEntry = (): { mode: Mode; token: string } => {
  const hash = window.location.hash.replace(/^#/, "");
  const [path, query = ""] = hash.split("?");
  if (path === "/reset-password") return { mode: "reset", token: new URLSearchParams(query).get("token") ?? "" };
  if (path === "/forgot-password") return { mode: "forgot", token: "" };
  return { mode: "login", token: "" };
};

export const LoginPage = () => {
  const [entry] = useState(readEntry);
  const [mode, setModeState] = useState<Mode>(entry.mode);

  useEffect(() => {
    if (entry.mode !== "login") window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, [entry.mode]);

  const setMode = (next: Mode) => setModeState(next);

  return (
    <div className="login">
      <section className="login__brand">
        <p className="brand"><span className="brand__mark"><Icon name="ticket" size={16} /></span>Helpdesk</p>
        <div>
          <h1>Le support, enfin lisible.</h1>
          <p>Ouvrez un ticket, assignez-le, suivez chaque échange jusqu'à la résolution.</p>
        </div>
        <div className="mock" aria-hidden>
          <div className="mock__row"><span className="badge badge--open">Ouvert</span><b>Imprimante réseau hors service</b><em>Haute</em></div>
          <div className="mock__row"><span className="badge badge--in_progress">En cours</span><b>Accès VPN refusé</b><em>Urgente</em></div>
          <div className="mock__row"><span className="badge badge--resolved">Résolu</span><b>Facture du mois dernier</b><em>Basse</em></div>
        </div>
      </section>
      <section className="login__panel">
        {mode === "login" && <LoginForm onSwitch={() => setMode("register")} onForgot={() => setMode("forgot")} />}
        {mode === "register" && <RegisterForm onSwitch={() => setMode("login")} />}
        {mode === "forgot" && <ForgotPasswordForm onBack={() => setMode("login")} />}
        {mode === "reset" && <ResetPasswordForm token={entry.token} onDone={() => setMode("login")} onRetry={() => setMode("forgot")} />}
      </section>
    </div>
  );
};

const LoginForm = ({ onSwitch, onForgot }: { onSwitch: () => void; onForgot: () => void }) => {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try { await login(email, password); } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  return (
    <form onSubmit={submit}>
      <h2>Bon retour</h2>
      <p className="muted">Connectez-vous pour accéder à vos tickets.</p>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" placeholder="vous@entreprise.com" required autoFocus />
      </label>
      <label>Mot de passe
        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        <button type="button" className="link forgot" onClick={onForgot}>Mot de passe oublié ?</button>
      </label>
      <ErrorNote error={error} />
      <button className="btn btn--block" disabled={busy}>{busy ? "Connexion…" : "Se connecter"}</button>
      <p className="switch">Pas encore de compte ? <button type="button" className="link" onClick={onSwitch}>Créer un compte</button></p>
    </form>
  );
};

const RegisterForm = ({ onSwitch }: { onSwitch: () => void }) => {
  const { register } = useServices();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try { await register.execute({ name, email, password }); setDone(true); }
    catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  if (done) {
    return (
      <div className="notice">
        <span className="notice__icon"><Icon name="check" size={22} /></span>
        <h2>Demande envoyée</h2>
        <p>Votre compte a été créé. Un administrateur doit l'activer avant votre première connexion — vous serez prévenu(e) par mail.</p>
        <button className="btn btn--block btn--ghost" onClick={onSwitch}>Retour à la connexion</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h2>Créer un compte</h2>
      <p className="muted">Votre compte sera activé par un administrateur.</p>
      <label>Nom complet
        <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={100} autoComplete="name" placeholder="Camille Martin" required autoFocus />
      </label>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} autoComplete="email" placeholder="vous@entreprise.com" required />
      </label>
      <label><span>Mot de passe</span>
        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72} pattern={PASSWORD_PATTERN} title={PASSWORD_HINT} autoComplete="new-password" required />
        <PasswordChecklist value={password} />
      </label>
      <ErrorNote error={error} />
      <button className="btn btn--block" disabled={busy}>{busy ? "Envoi…" : "Demander un compte"}</button>
      <p className="switch">Déjà un compte ? <button type="button" className="link" onClick={onSwitch}>Se connecter</button></p>
    </form>
  );
};

const ForgotPasswordForm = ({ onBack }: { onBack: () => void }) => {
  const { requestPasswordReset } = useServices();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try { setMessage(await requestPasswordReset.execute(email)); }
    catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  if (message !== null) {
    return (
      <div className="notice">
        <span className="notice__icon"><Icon name="check" size={22} /></span>
        <h2>Vérifiez votre boîte mail</h2>
        <p>{message || "Si votre compte existe et est actif, vous recevrez un lien. Sinon, merci de contacter l'administrateur."}</p>
        <button className="btn btn--block btn--ghost" onClick={onBack}>Retour à la connexion</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h2>Mot de passe oublié</h2>
      <p className="muted">Saisissez votre email : si votre compte existe et est actif, vous recevrez un lien pour choisir un nouveau mot de passe.</p>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} autoComplete="username" placeholder="vous@entreprise.com" required autoFocus />
      </label>
      <ErrorNote error={error} />
      <button className="btn btn--block" disabled={busy}>{busy ? "Envoi…" : "Envoyer le lien"}</button>
      <p className="switch"><button type="button" className="link" onClick={onBack}>Retour à la connexion</button></p>
    </form>
  );
};

const ResetPasswordForm = ({ token, onDone, onRetry }: { token: string; onDone: () => void; onRetry: () => void }) => {
  const { resetPassword } = useServices();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const mismatch = confirm !== "" && confirm !== password;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (mismatch) return;
    setBusy(true);
    setError(null);
    try { await resetPassword.execute(token, password); setDone(true); }
    catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  if (!token) {
    return (
      <div className="notice">
        <h2>Lien invalide</h2>
        <p>Ce lien de réinitialisation est incomplet. Faites une nouvelle demande.</p>
        <button className="btn btn--block" onClick={onRetry}>Mot de passe oublié</button>
      </div>
    );
  }

  if (done) {
    return (
      <div className="notice">
        <span className="notice__icon"><Icon name="check" size={22} /></span>
        <h2>Mot de passe modifié</h2>
        <p>Vous pouvez maintenant vous connecter avec votre nouveau mot de passe.</p>
        <button className="btn btn--block" onClick={onDone}>Se connecter</button>
      </div>
    );
  }

  return (
    <form onSubmit={submit}>
      <h2>Nouveau mot de passe</h2>
      <p className="muted">Choisissez un mot de passe pour votre compte.</p>
      <label><span>Nouveau mot de passe</span>
        <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72} pattern={PASSWORD_PATTERN} title={PASSWORD_HINT} autoComplete="new-password" required autoFocus />
        <PasswordChecklist value={password} />
      </label>
      <label>Confirmer le mot de passe
        <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required aria-invalid={mismatch} />
      </label>
      {mismatch && <p className="error" role="alert">Les deux mots de passe ne correspondent pas.</p>}
      <ErrorNote error={error} />
      {error && <p className="switch">Le lien a peut-être expiré. <button type="button" className="link" onClick={onRetry}>Faire une nouvelle demande</button></p>}
      <button className="btn btn--block" disabled={busy || mismatch}>{busy ? "Enregistrement…" : "Enregistrer le mot de passe"}</button>
    </form>
  );
};
