import { useState, type FormEvent } from "react";
import { useAuth } from "../auth-context";
import {
  TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES,
  type Ticket, type TicketCategory, type TicketPriority, type TicketStatus
} from "../../domain/ticket";
import { useServices } from "../services";
import { useAsync } from "../hooks/use-async";
import { navigate } from "../hooks/use-route";
import { EmptyState, ErrorNote, PriorityMark, StatusMark } from "../components/Marks";
import { Avatar } from "../components/Avatar";
import { Icon, type IconName } from "../components/Icon";
import { Modal } from "../components/Modal";
import { CATEGORY_LABEL, PRIORITY_LABEL, STATUS_LABEL, formatDate, shortId } from "../labels";

const LIMIT = 10;

export const TicketsPage = ({ mode }: { mode: "all" | "assigned" }) => {
  const { searchTickets, listAssignedTickets, getTicketStats } = useServices();
  const { can } = useAuth();
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [priority, setPriority] = useState<TicketPriority | "">("");
  const [category, setCategory] = useState<TicketCategory | "">("");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);

  const stats = useAsync(() => (mode === "all" ? getTicketStats.execute() : Promise.resolve(null)), [mode]);

  const { data, error, loading } = useAsync(async () => {
    if (mode === "assigned") {
      const items = await listAssignedTickets.execute();
      return { items, total: items.length, page: 1, limit: items.length, totalPages: 1 };
    }
    return searchTickets.execute({
      page, limit: LIMIT,
      status: status || undefined, priority: priority || undefined, category: category || undefined
    });
  }, [mode, status, priority, category, page]);

  const apply = (fn: () => void) => { fn(); setPage(1); };
  const s = stats.data;
  const all = s ? s.OPEN + s.IN_PROGRESS + s.RESOLVED + s.CLOSED : undefined;

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{mode === "assigned" ? "Mes tickets" : "Tickets"}</h1>
          <p>{mode === "assigned"
            ? "Les demandes dont vous avez la charge."
            : can("TICKET_VIEW_ALL") ? "Toutes les demandes de support, en un coup d'œil." : "Les demandes que vous avez créées ou qui vous sont assignées."}</p>
        </div>
        {mode === "all" && can("TICKET_CREATE") && (
          <button className="btn" onClick={() => setCreating(true)}><Icon name="plus" size={16} /> Nouveau ticket</button>
        )}
      </div>

      {creating && (
        <Modal title="Nouveau ticket" onClose={() => setCreating(false)}>
          <NewTicketForm onCreated={(t) => navigate(`/tickets/${t.id}`)} />
        </Modal>
      )}

      {mode === "all" && (
        <section className="stats">
          <Stat icon="inbox" tone="open" label="Ouverts" value={s?.OPEN} active={status === "OPEN"}
                onClick={() => apply(() => { setStatus("OPEN"); setPriority(""); })} />
          <Stat icon="loader" tone="in_progress" label="En cours" value={s?.IN_PROGRESS} active={status === "IN_PROGRESS"}
                onClick={() => apply(() => { setStatus("IN_PROGRESS"); setPriority(""); })} />
          <Stat icon="alert" tone="urgent" label="Urgents" value={s?.URGENT} active={priority === "URGENT"}
                onClick={() => apply(() => { setPriority("URGENT"); setStatus(""); })} />
          <Stat icon="check" tone="resolved" label="Résolus" value={s?.RESOLVED} active={status === "RESOLVED"}
                onClick={() => apply(() => { setStatus("RESOLVED"); setPriority(""); })} />
        </section>
      )}

      <section className="card">
        {mode === "all" && (
          <div className="toolbar">
            <div className="tabs" role="tablist">
              <button role="tab" aria-selected={status === ""} onClick={() => apply(() => setStatus(""))}>
                Tous {all !== undefined && <span>{all}</span>}
              </button>
              {TICKET_STATUSES.map((st) => (
                <button key={st} role="tab" aria-selected={status === st} onClick={() => apply(() => setStatus(st))}>
                  {STATUS_LABEL[st]} {s && <span>{s[st]}</span>}
                </button>
              ))}
            </div>
            <div className="toolbar__filters">
              <select value={priority} onChange={(e) => apply(() => setPriority(e.target.value as TicketPriority | ""))} aria-label="Priorité">
                <option value="">Toutes priorités</option>
                {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
              </select>
              <select value={category} onChange={(e) => apply(() => setCategory(e.target.value as TicketCategory | ""))} aria-label="Catégorie">
                <option value="">Toutes catégories</option>
                {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
              </select>
            </div>
          </div>
        )}

        <ErrorNote error={error} />

        {data && data.items.length > 0 && (
          <table className="table">
            <thead>
              <tr><th>Sujet</th><th>Statut</th><th>Priorité</th><th>Assigné à</th><th>Catégorie</th><th className="num">Créé le</th></tr>
            </thead>
            <tbody>{data.items.map((t) => <Row key={t.id} ticket={t} />)}</tbody>
          </table>
        )}

        {!loading && data?.items.length === 0 && (
          <EmptyState title="Aucun ticket" hint="Aucune demande ne correspond à ces critères." />
        )}
        {loading && !data && <EmptyState title="Chargement…" />}

        {data && data.totalPages > 1 && (
          <footer className="pager">
            <span>Page {data.page} sur {data.totalPages} · {data.total} tickets</span>
            <div>
              <button className="btn btn--ghost btn--sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</button>
              <button className="btn btn--ghost btn--sm" disabled={page >= data.totalPages} onClick={() => setPage(page + 1)}>Suivant</button>
            </div>
          </footer>
        )}
      </section>
    </>
  );
};

const Stat = ({ icon, tone, label, value, active, onClick }: {
  icon: IconName; tone: string; label: string; value?: number; active: boolean; onClick: () => void;
}) => (
  <button className={`stat stat--${tone}`} aria-pressed={active} onClick={onClick}>
    <span className="stat__icon"><Icon name={icon} /></span>
    <span className="stat__value">{value ?? "–"}</span>
    <span className="stat__label">{label}</span>
  </button>
);

const Row = ({ ticket: t }: { ticket: Ticket }) => (
  <tr onClick={() => navigate(`/tickets/${t.id}`)} tabIndex={0} onKeyDown={(e) => e.key === "Enter" && navigate(`/tickets/${t.id}`)}>
    <td>
      <div className="subject">{t.title}</div>
      <div className="ref">#{shortId(t.id)}</div>
    </td>
    <td><StatusMark status={t.status} /></td>
    <td><PriorityMark priority={t.priority} /></td>
    <td>
      {t.assignedToId
        ? <span className="person"><Avatar name={t.assignedToName ?? "?"} seed={t.assignedToId} size={24} />{t.assignedToName ?? "Utilisateur supprimé"}</span>
        : <span className="muted">Non assigné</span>}
    </td>
    <td>{CATEGORY_LABEL[t.category]}</td>
    <td className="num">{formatDate(t.createdAt)}</td>
  </tr>
);

const NewTicketForm = ({ onCreated }: { onCreated: (t: Ticket) => void }) => {
  const { createTicket, listUsers } = useServices();
  const { user, can } = useAuth();
  const me = user!;
  const users = useAsync(() => (can("TICKET_ASSIGN") ? listUsers.execute() : Promise.resolve([])), [me.id]);
  const [assignedToId, setAssignedToId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TicketPriority>("MEDIUM");
  const [category, setCategory] = useState<TicketCategory>("TECHNICAL");
  const [error, setError] = useState<Error | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try { onCreated(await createTicket.execute({ title, description, priority, category, assignedToId: assignedToId || null })); }
    catch (err) { setError(err as Error); setBusy(false); }
  };

  return (
    <form className="form" onSubmit={submit}>
      <label>Sujet
        <input value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={100} placeholder="Résumez le problème en une phrase" required autoFocus />
      </label>
      <label>Description
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} minLength={10} rows={5} placeholder="Que s'est-il passé ? Depuis quand ?" required />
      </label>
      <div className="row">
        <label>Priorité
          <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
            {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
          </select>
        </label>
        <label>Catégorie
          <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
            {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
          </select>
        </label>
      </div>
      {can("TICKET_ASSIGN") && (
        <label><span>Assigner à <small>optionnel</small></span>
          <select value={assignedToId} onChange={(e) => setAssignedToId(e.target.value)}>
            <option value="">Personne pour l'instant</option>
            {users.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
      )}
      <ErrorNote error={error} />
      <button className="btn btn--block" disabled={busy}>{busy ? "Création…" : "Créer le ticket"}</button>
    </form>
  );
};
