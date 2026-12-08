import { useMemo, useState, type FormEvent } from "react";
import { PASSWORD_HINT, PASSWORD_PATTERN } from "../../domain/password-policy";
import { PasswordChecklist } from "../components/PasswordChecklist";
import { PasswordInput } from "../components/PasswordInput";
import { USER_ROLES_LIST, type User, type UserRole } from "../../domain/user";
import { countPermissions, hasBit, hasPermission, withBit, type PermissionCatalog } from "../../domain/permissions";
import { useAuth } from "../auth-context";
import { useServices } from "../services";
import { useAsync } from "../hooks/use-async";
import { Avatar } from "../components/Avatar";
import { Icon } from "../components/Icon";
import { Modal } from "../components/Modal";
import { EmptyState, ErrorNote } from "../components/Marks";

const ROLE_LABEL: Record<UserRole, string> = { USER: "Utilisateur", ADMIN: "Administrateur" };

export const UsersPage = () => {
  const { user, can, catalog } = useAuth();
  const me = user!;
  const { listUsers, updateUser, deleteUser } = useServices();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const { data, error: loadError, loading, reload } = useAsync(() => listUsers.execute(), []);

  const pending = data?.filter((u) => !u.active).length ?? 0;

  const run = async (fn: () => Promise<unknown>) => {
    setError(null);
    try { await fn(); reload(); } catch (e) { setError(e as Error); }
  };

  const remove = (u: User) => {
    if (confirm(`Supprimer définitivement le compte de ${u.name} ?\n\nSes tickets assignés redeviendront non assignés.`)) {
      run(() => deleteUser.execute(u.id));
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Utilisateurs</h1>
          <p>{data ? `${data.length} compte${data.length > 1 ? "s" : ""} sur la plateforme.` : "Les comptes de la plateforme."}</p>
        </div>
        {can("USER_CREATE") && (
          <button className="btn" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> Nouvel utilisateur</button>
        )}
      </div>

      {pending > 0 && can("USER_UPDATE") && (
        <div className="banner" role="status">
          <Icon name="alert" size={18} />
          <span><strong>{pending} compte{pending > 1 ? "s" : ""} en attente d'activation.</strong> Activez-les avec l'interrupteur de la colonne « Actif ».</span>
        </div>
      )}

      {creating && catalog && (
        <Modal title="Nouvel utilisateur" onClose={() => setCreating(false)}>
          <UserForm catalog={catalog} onDone={() => { setCreating(false); reload(); }} />
        </Modal>
      )}
      {editing && catalog && (
        <Modal title="Modifier l'utilisateur" onClose={() => setEditing(null)}>
          <UserForm catalog={catalog} user={editing} isSelf={editing.id === me.id} onDone={() => { setEditing(null); reload(); }} />
        </Modal>
      )}

      <ErrorNote error={error ?? loadError} />

      <section className="card">
        {data && catalog && (
          <table className="table table--static">
            <thead>
              <tr><th>Utilisateur</th><th>Email</th><th>Rôle</th><th>Permissions</th><th>Actif</th><th className="num">Actions</th></tr>
            </thead>
            <tbody>
              {data.map((u) => {
                const self = u.id === me.id;
                return (
                  <tr key={u.id} className={u.active ? "" : "row--inactive"}>
                    <td>
                      <div className="person">
                        <Avatar name={u.name} seed={u.id} />
                        <span className="subject">{u.name}</span>
                        {self && <span className="muted">(vous)</span>}
                      </div>
                    </td>
                    <td>{u.email}</td>
                    <td><span className={`badge ${u.role === "ADMIN" ? "badge--admin" : "badge--closed"}`}>{ROLE_LABEL[u.role]}</span></td>
                    <td>
                      <span className="perm-count">{countPermissions(catalog, u.permissions)}/{catalog.permissions.length}</span>
                      {u.customPermissions && <span className="tag">sur mesure</span>}
                    </td>
                    <td>
                      <label className="switch-ctl" title={self ? "Vous ne pouvez pas désactiver votre propre compte" : undefined}>
                        <input type="checkbox" role="switch" checked={u.active} disabled={self || !can("USER_UPDATE")}
                               onChange={(e) => run(() => updateUser.execute(u.id, { active: e.target.checked }))}
                               aria-label={`Compte de ${u.name} actif`} />
                        <span className="switch-ctl__track" aria-hidden />
                        <span className={u.active ? "yes" : "no"}>{u.active ? "Oui" : "Non"}</span>
                      </label>
                    </td>
                    <td className="num">
                      <div className="actions">
                        {can("USER_UPDATE") && (
                          <button className="icon-btn" onClick={() => setEditing(u)} aria-label={`Modifier ${u.name}`} title="Modifier"><Icon name="edit" size={16} /></button>
                        )}
                        {can("USER_DELETE") && (
                          <button className="icon-btn icon-btn--danger" disabled={self} onClick={() => remove(u)}
                                  aria-label={`Supprimer ${u.name}`} title={self ? "Vous ne pouvez pas supprimer votre propre compte" : "Supprimer"}><Icon name="trash" size={16} /></button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
        {loading && !data && <EmptyState title="Chargement…" />}
      </section>
    </>
  );
};

const UserForm = ({ catalog, user, isSelf = false, onDone }: {
  catalog: PermissionCatalog; user?: User; isSelf?: boolean; onDone: () => void;
}) => {
  const { user: actor, can } = useAuth();
  const { createUser, updateUser } = useServices();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>(user?.role ?? "USER");
  const [active, setActive] = useState(user?.active ?? true);
  const [bits, setBits] = useState(user?.permissions ?? catalog.rolePresets[user?.role ?? "USER"]);
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);

  const canManage = can("USER_MANAGE_PERMISSIONS") && !isSelf;
  const preset = catalog.rolePresets[role];
  const custom = bits !== preset;

  const groups = useMemo(() => {
    const byGroup = new Map<string, typeof catalog.permissions>();
    for (const p of catalog.permissions) byGroup.set(p.group, [...(byGroup.get(p.group) ?? []), p]);
    return [...byGroup.entries()];
  }, [catalog]);

  const changeRole = (next: UserRole) => {
    setRole(next);
    setBits(catalog.rolePresets[next]); // un rôle = un préréglage de permissions
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (user) {
        const patch: Parameters<typeof updateUser.execute>[1] = { name, email };
        if (!isSelf && can("USER_UPDATE")) patch.active = active;
        if (canManage) {
          if (role !== user.role) patch.role = role;
          if (bits !== user.permissions || (role !== user.role && custom)) patch.permissions = custom ? bits : null;
        }
        await updateUser.execute(user.id, patch);
      } else {
        await createUser.execute({
          name, email, password, active,
          ...(canManage ? { role, ...(custom ? { permissions: bits } : {}) } : {})
        });
      }
      onDone();
    } catch (err) { setError(err as Error); setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>Nom complet
        <input value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={100} placeholder="Camille Martin" required autoFocus />
      </label>
      <label>Email
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} autoComplete="off" placeholder="camille@entreprise.com" required />
      </label>
      {!user && (
        <label><span>Mot de passe</span>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} maxLength={72} pattern={PASSWORD_PATTERN} title={PASSWORD_HINT} autoComplete="new-password" required />
          <PasswordChecklist value={password} />
        </label>
      )}
      <div className="row">
        <label>Rôle
          <select value={role} onChange={(e) => changeRole(e.target.value as UserRole)} disabled={!canManage}>
            {USER_ROLES_LIST.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}
          </select>
        </label>
        <label className="check">
          <span>Compte</span>
          <span className="check__box">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} disabled={isSelf || (!!user && !can("USER_UPDATE"))} />
            Actif
          </span>
        </label>
      </div>

      {can("USER_MANAGE_PERMISSIONS") && (
        <fieldset className="perms" disabled={isSelf}>
          <legend>
            Permissions
            {custom ? <span className="tag">sur mesure</span> : <span className="tag tag--muted">préréglage « {ROLE_LABEL[role]} »</span>}
          </legend>
          {groups.map(([group, items]) => (
            <div className="perms__group" key={group}>
              <h4>{group}</h4>
              {items.map((p) => {
                const owned = hasPermission(catalog, actor!.permissions, p.key);
                return (
                  <label className="perms__item" key={p.key} title={owned ? undefined : "Vous ne possédez pas cette permission"}>
                    <input type="checkbox" checked={hasBit(bits, p.bit)} disabled={!owned && !hasBit(bits, p.bit)}
                           onChange={(e) => setBits(withBit(bits, p.bit, e.target.checked))} />
                    <span>{p.label}</span>
                  </label>
                );
              })}
            </div>
          ))}
          {custom && (
            <button type="button" className="link" onClick={() => setBits(preset)}>Rétablir le préréglage « {ROLE_LABEL[role]} »</button>
          )}
        </fieldset>
      )}
      {isSelf && <p className="muted">Vous ne pouvez pas changer votre propre rôle, vos permissions ni désactiver votre compte.</p>}
      <ErrorNote error={error} />
      <button className="btn btn--block" disabled={busy}>
        {busy ? "Enregistrement…" : user ? "Enregistrer" : "Créer le compte"}
      </button>
    </form>
  );
};
