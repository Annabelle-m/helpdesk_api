import { useState, type FormEvent } from "react";
import { PASSWORD_HINT, PASSWORD_PATTERN } from "../../domain/password-policy";
import { PasswordChecklist } from "../components/PasswordChecklist";
import { PasswordInput } from "../components/PasswordInput";
import { hasBit } from "../../domain/permissions";
import { useAuth } from "../auth-context";
import { useServices } from "../services";
import { Avatar } from "../components/Avatar";
import { ErrorNote } from "../components/Marks";

export const ProfilePage = () => {
  const { user, catalog } = useAuth();
  const me = user!;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Mon profil</h1>
          <p>Vos informations de compte. Seul votre mot de passe est modifiable ici.</p>
        </div>
      </div>

      <div className="profile">
        <section className="card profile__card">
          <div className="profile__id">
            <Avatar name={me.name} seed={me.id} size={56} />
            <div>
              <h2>{me.name}</h2>
              <span className={`badge ${me.role === "ADMIN" ? "badge--admin" : "badge--closed"}`}>
                {me.role === "ADMIN" ? "Administrateur" : "Utilisateur"}
              </span>
            </div>
          </div>
          <dl>
            <dt>Nom</dt><dd>{me.name}</dd>
            <dt>Email</dt><dd>{me.email}</dd>
            <dt>Statut du compte</dt><dd><span className="badge badge--resolved">Actif</span></dd>
          </dl>
          <div className="perms-list">
            <h3>Vos permissions{me.customPermissions && <span className="tag">personnalisées</span>}</h3>
            <ul>
              {catalog?.permissions.filter((p) => hasBit(me.permissions, p.bit)).map((p) => <li key={p.key}>{p.label}</li>)}
            </ul>
          </div>
          <p className="muted profile__hint">Pour modifier votre nom, votre email ou vos permissions, contactez un administrateur.</p>
        </section>

        <section className="card profile__card">
          <h2>Changer de mot de passe</h2>
          <PasswordForm />
        </section>
      </div>
    </>
  );
};

const PasswordForm = () => {
  const { changePassword } = useServices();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<Error | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const mismatch = confirm.length > 0 && next !== confirm;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (mismatch) return;
    setBusy(true);
    setError(null);
    setDone(false);
    try {
      await changePassword.execute(current, next);
      setCurrent(""); setNext(""); setConfirm("");
      setDone(true);
    } catch (err) { setError(err as Error); } finally { setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>Mot de passe actuel
        <PasswordInput value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" required />
      </label>
      <label><span>Nouveau mot de passe</span>
        <PasswordInput value={next} onChange={(e) => setNext(e.target.value)} minLength={8} maxLength={72} pattern={PASSWORD_PATTERN} title={PASSWORD_HINT} autoComplete="new-password" required />
        <PasswordChecklist value={next} />
      </label>
      <label>Confirmer le nouveau mot de passe
        <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" required aria-invalid={mismatch} />
      </label>
      {mismatch && <p className="error" role="alert">Les deux mots de passe ne correspondent pas.</p>}
      <ErrorNote error={error} />
      {done && <p className="success" role="status">Mot de passe modifié. Vos autres appareils ont été déconnectés.</p>}
      <div><button className="btn" disabled={busy || mismatch}>{busy ? "Enregistrement…" : "Enregistrer"}</button></div>
    </form>
  );
};
