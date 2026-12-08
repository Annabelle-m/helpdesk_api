import type { ReactNode } from "react";
import { useAuth } from "../auth-context";
import type { Route } from "../hooks/use-route";
import { Avatar } from "./Avatar";
import { Icon, type IconName } from "./Icon";

export const Shell = ({ route, children }: { route: Route; children: ReactNode }) => {
  const { user, logout, can } = useAuth();
  const active = route.name === "assigned" || route.name === "users" || route.name === "profile" ? route.name : "tickets";

  const items: { key: string; href: string; label: string; icon: IconName; show: boolean }[] = [
    { key: "tickets", href: "#/tickets", label: "Tickets", icon: "inbox", show: true },
    { key: "assigned", href: "#/assigned", label: "Mes tickets", icon: "clipboardCheck", show: can("TICKET_VIEW_ALL") },
    { key: "users", href: "#/users", label: "Utilisateurs", icon: "users", show: can("USER_VIEW_ALL") },
    { key: "profile", href: "#/profile", label: "Mon profil", icon: "user", show: true }
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <a className="brand" href="#/tickets">
          <span className="brand__mark"><Icon name="ticket" size={16} /></span>
          Helpdesk
        </a>
        <nav>
          {items.filter((i) => i.show).map((i) => (
            <a key={i.key} href={i.href} aria-current={active === i.key ? "page" : undefined}>
              <Icon name={i.icon} /> <span>{i.label}</span>
            </a>
          ))}
        </nav>
        <div className="me">
          <Avatar name={user?.name ?? "?"} seed={user?.id} />
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.role === "ADMIN" ? "Administrateur" : "Utilisateur"}</span>
          </div>
          <button className="icon-btn" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter">
            <Icon name="logout" />
          </button>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
};
