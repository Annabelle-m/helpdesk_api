import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES, canAssignTicket, canChangeTicketStatus,
  canDeleteTicket, canEditTicketContent, type Ticket, type TicketCategory, type TicketPriority, type TicketStatus
} from "../../domain/ticket";
import { canDeleteComment } from "../../domain/comment";
import type { HistoryEntry } from "../../domain/history";
import type { User } from "../../domain/user";
import { useAuth } from "../auth-context";
import { useServices } from "../services";
import { useAsync } from "../hooks/use-async";
import { navigate } from "../hooks/use-route";
import { EmptyState, ErrorNote, PriorityMark, StatusMark } from "../components/Marks";
import { Avatar } from "../components/Avatar";
import { Icon } from "../components/Icon";
import { CATEGORY_LABEL, PRIORITY_LABEL, STATUS_LABEL, formatDateTime, shortId } from "../labels";

export const TicketPage = ({ id }: { id: string }) => {
  const { user, can } = useAuth();
  const me = user!;
  const s = useServices();
  const [error, setError] = useState<Error | null>(null);
  const [editing, setEditing] = useState(false);

  const ticket = useAsync(() => s.getTicket.execute(id), [id]);
  const comments = useAsync(() => s.listComments.execute(id), [id]);
  const history = useAsync(() => s.listTicketHistory.execute(id), [id]);
  const users = useAsync(() => (can("USER_VIEW_ALL") || can("TICKET_ASSIGN") ? s.listUsers.execute() : Promise.resolve([] as User[])), [me.id]);

  const names = useMemo(() => new Map((users.data ?? []).map((u) => [u.id, u.name])), [users.data]);
  const nameOf = (userId: string | null) =>
    !userId ? "Personne" : userId === me.id ? me.name : names.get(userId) ?? `Utilisateur ${shortId(userId)}`;

  const t = ticket.data;

  const act = async (fn: () => Promise<Ticket | void>) => {
    setError(null);
    try {
      const result = await fn();
      if (result) ticket.setData(result);
      history.reload();
    } catch (e) { setError(e as Error); }
  };

  if (ticket.error) return <><a className="back" href="#/tickets"><Icon name="back" size={16} /> Tickets</a><ErrorNote error={ticket.error} /></>;
  if (!t) return <EmptyState title="Chargement…" />;

  return (
    <>
      <a className="back" href="#/tickets"><Icon name="back" size={16} /> Retour aux tickets</a>
      <div className="detail">
        <div className="detail__main">
          <section className="card ticket">
            <div className="ticket__badges">
              <StatusMark status={t.status} />
              <PriorityMark priority={t.priority} />
              <span className="ref">#{shortId(t.id)}</span>
            </div>

            {editing
              ? <EditForm ticket={t} onCancel={() => setEditing(false)}
                  onSave={(patch) => act(async () => { const r = await s.updateTicket.execute(t.id, patch); setEditing(false); return r; })} />
              : <>
                  <h1>{t.title}</h1>
                  <p className="ticket__by">
                    <Avatar name={nameOf(t.creatorId)} seed={t.creatorId} size={22} />
                    {nameOf(t.creatorId)} · {formatDateTime(t.createdAt)}
                  </p>
                  <p className="description">{t.description}</p>
                  {canEditTicketContent(t, me, can) && (
                    <button className="btn btn--ghost btn--sm" onClick={() => setEditing(true)}><Icon name="edit" size={14} /> Modifier</button>
                  )}
                </>}
            <ErrorNote error={error} />
          </section>

          <section className="card comments">
            <h2><Icon name="chat" size={18} /> Discussion <span className="count">{comments.data?.length ?? 0}</span></h2>
            {comments.data?.map((c) => (
              <div className="comment" key={c.id}>
                <Avatar name={nameOf(c.creatorId)} seed={c.creatorId} />
                <div className="comment__body">
                  <div className="comment__meta">
                    <strong>{nameOf(c.creatorId)}</strong>
                    <span>{formatDateTime(c.createdAt)}</span>
                    {canDeleteComment(c, me, can) && (
                      <button className="icon-btn icon-btn--sm" aria-label="Supprimer le message" title="Supprimer"
                              onClick={() => s.deleteComment.execute(c.id).then(comments.reload).catch(setError)}>
                        <Icon name="trash" size={15} />
                      </button>
                    )}
                  </div>
                  <p>{c.content}</p>
                </div>
              </div>
            ))}
            {comments.data?.length === 0 && <EmptyState title="Aucun message" hint="Démarrez la discussion ci-dessous." />}
            <CommentForm me={me} onSubmit={async (content) => { await s.addComment.execute(id, content); comments.reload(); history.reload(); }} />
          </section>
        </div>

        <aside className="detail__side">
          <section className="card side">
            <h3>Détails</h3>
            <dl>
              <dt>Statut</dt>
              <dd>
                {canChangeTicketStatus(t, me, can)
                  ? <select value={t.status} onChange={(e) => act(() => s.updateTicket.execute(t.id, { status: e.target.value as TicketStatus }))}>
                      {TICKET_STATUSES.map((x) => <option key={x} value={x}>{STATUS_LABEL[x]}</option>)}
                    </select>
                  : <StatusMark status={t.status} />}
              </dd>
              <dt>Assigné à</dt>
              <dd>
                {canAssignTicket(can)
                  ? <select value={t.assignedToId ?? ""} onChange={(e) => act(() => s.assignTicket.execute(t.id, e.target.value || null))}>
                      <option value="">Personne</option>
                      {users.data?.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                    </select>
                  : t.assignedToId
                    ? <span className="person"><Avatar name={t.assignedToName ?? nameOf(t.assignedToId)} seed={t.assignedToId} size={24} />{t.assignedToName ?? nameOf(t.assignedToId)}</span>
                    : <span className="muted">Personne</span>}
              </dd>
              <dt>Catégorie</dt><dd>{CATEGORY_LABEL[t.category]}</dd>
              <dt>Mis à jour</dt><dd>{formatDateTime(t.updatedAt)}</dd>
              {t.resolvedAt && <><dt>Résolu le</dt><dd>{formatDateTime(t.resolvedAt)}</dd></>}
            </dl>
          </section>

          <section className="card side">
            <h3>Historique</h3>
            <ol className="timeline">
              {history.data?.map((h) => (
                <li key={h.id}>
                  <span>{describe(h, nameOf)}</span>
                  {h.action === "COMMENT_ADDED" && typeof h.newData?.content === "string" && (
                    <q className="timeline__quote">{excerpt(h.newData.content)}</q>
                  )}
                  <time>{formatDateTime(h.createdAt)}</time>
                </li>
              ))}
            </ol>
          </section>

          {canDeleteTicket(can) && (
            <button className="btn btn--danger btn--block" onClick={() => {
              if (confirm("Supprimer définitivement ce ticket ?")) act(async () => { await s.deleteTicket.execute(t.id); navigate("/tickets"); });
            }}><Icon name="trash" size={16} /> Supprimer le ticket</button>
          )}
        </aside>
      </div>
    </>
  );
};

const FIELD: Record<string, string> = {
  title: "le sujet", description: "la description", priority: "la priorité", category: "la catégorie",
  status: "le statut", assignedToId: "l'assignation", resolvedAt: "la date de résolution"
};

const excerpt = (text: string, max = 80) => (text.length > max ? text.slice(0, max).trimEnd() + "…" : text);

function describe(h: HistoryEntry, nameOf: (id: string | null) => string): string {
  const who = nameOf(h.userId);
  if (h.action === "TICKET_CREATED") return `${who} a créé le ticket`;
  if (h.action === "COMMENT_ADDED") return `${who} a écrit dans la discussion`;
  const next = h.newData ?? {};
  if (h.action === "TICKET_ASSIGNED") return `${who} a assigné le ticket à ${nameOf((next.assignedToId as string | null) ?? null)}`;
  if ("status" in next) return `${who} a passé le statut à « ${STATUS_LABEL[next.status as TicketStatus]} »`;
  const fields = Object.keys(next).filter((k) => k !== "resolvedAt").map((k) => FIELD[k] ?? k);
  return `${who} a modifié ${fields.join(", ")}`;
}

const CommentForm = ({ me, onSubmit }: { me: User; onSubmit: (content: string) => Promise<void> }) => {
  const [content, setContent] = useState("");
  const [error, setError] = useState<Error | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try { await onSubmit(content); setContent(""); } catch (err) { setError(err as Error); }
  };

  return (
    <form className="composer" onSubmit={submit}>
      <Avatar name={me.name} seed={me.id} />
      <div>
        <textarea value={content} onChange={(e) => setContent(e.target.value)} maxLength={255} rows={2} placeholder="Écrire un message…" required />
        <ErrorNote error={error} />
        <div className="composer__foot">
          <span>{content.length}/255</span>
          <button className="btn btn--sm"><Icon name="send" size={14} /> Envoyer</button>
        </div>
      </div>
    </form>
  );
};

const EditForm = ({ ticket, onSave, onCancel }: {
  ticket: Ticket; onCancel: () => void;
  onSave: (patch: { title: string; description: string; priority: TicketPriority; category: TicketCategory }) => void;
}) => {
  const [title, setTitle] = useState(ticket.title);
  const [description, setDescription] = useState(ticket.description);
  const [priority, setPriority] = useState(ticket.priority);
  const [category, setCategory] = useState(ticket.category);
  useEffect(() => { document.title = `Modifier · ${ticket.title}`; return () => { document.title = "Helpdesk"; }; }, [ticket.title]);

  return (
    <form className="form" onSubmit={(e) => { e.preventDefault(); onSave({ title, description, priority, category }); }}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} minLength={3} maxLength={100} required />
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} minLength={10} rows={5} required />
      <div className="row">
        <select value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)}>
          {TICKET_PRIORITIES.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
          {TICKET_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>
      </div>
      <div className="row row--end"><button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>Annuler</button><button className="btn btn--sm">Enregistrer</button></div>
    </form>
  );
};
