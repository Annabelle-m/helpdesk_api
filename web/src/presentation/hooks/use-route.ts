import { useEffect, useState } from "react";

export type Route =
  | { name: "tickets" }
  | { name: "assigned" }
  | { name: "users" }
  | { name: "profile" }
  | { name: "ticket"; id: string };

const parse = (hash: string): Route => {
  const path = hash.replace(/^#/, "");
  const detail = path.match(/^\/tickets\/([0-9a-f-]{36})$/i);
  if (detail) return { name: "ticket", id: detail[1] };
  if (path === "/assigned") return { name: "assigned" };
  if (path === "/users") return { name: "users" };
  if (path === "/profile") return { name: "profile" };
  return { name: "tickets" };
};

export const navigate = (path: string) => { window.location.hash = path; };

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parse(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
