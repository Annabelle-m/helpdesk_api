import { useEffect } from "react";
import type { PermissionKey } from "../domain/permissions";
import { useAuth } from "./auth-context";
import { navigate, useRoute } from "./hooks/use-route";
import { Shell } from "./components/Shell";
import { LoginPage } from "./pages/LoginPage";
import { TicketsPage } from "./pages/TicketsPage";
import { TicketPage } from "./pages/TicketPage";
import { UsersPage } from "./pages/UsersPage";
import { ProfilePage } from "./pages/ProfilePage";

const REQUIRED: Partial<Record<string, PermissionKey>> = { users: "USER_VIEW_ALL", assigned: "TICKET_VIEW_ALL" };

export const App = () => {
  const { user, ready, can } = useAuth();
  const route = useRoute();

  const required = REQUIRED[route.name];
  const forbidden = !!user && !!required && !can(required);

  useEffect(() => {
    if (forbidden) navigate("/tickets");
  }, [forbidden]);

  if (!ready) return null;
  if (!user) return <LoginPage />;
  if (forbidden) return null;

  return (
    <Shell route={route}>
      {route.name === "ticket" && <TicketPage key={route.id} id={route.id} />}
      {route.name === "tickets" && <TicketsPage mode="all" />}
      {route.name === "assigned" && <TicketsPage mode="assigned" />}
      {route.name === "users" && <UsersPage />}
      {route.name === "profile" && <ProfilePage />}
    </Shell>
  );
};
