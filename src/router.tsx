import { LoaderCircle } from "lucide-react";
import type { ComponentType } from "react";
import {
  lazyRouteComponent,
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
} from "@tanstack/react-router";
import { client } from "./lib/client";
import { bySlug, validTag } from "./data/notes";
import { Frame } from "./components/Frame";
import { PageError, Failure } from "./pages/Errors";
import { Listing } from "./pages/Home";
import { Reader } from "./pages/Reader";

const bodies = import.meta.glob<{ default: ComponentType }>("../notes/*.mdx");
const root = createRootRoute({
  component: Frame,
  notFoundComponent: () => <PageError />,
});
const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  validateSearch: (
    s: Record<string, unknown>,
  ): { tag?: string; page?: string } => ({
    tag: validTag(s.tag),
    page:
      s.page === undefined
        ? undefined
        : typeof s.page === "number"
          ? String(s.page)
          : "invalid",
  }),
  component: function Index() {
    const { tag, page } = home.useSearch();
    return <Listing raw={page ?? "1"} tag={tag} />;
  },
});
const numbered = createRoute({
  getParentRoute: () => root,
  path: "/page/$number",
  validateSearch: (s: Record<string, unknown>): { tag?: string } => ({
    tag: validTag(s.tag),
  }),
  component: function Numbered() {
    const { number } = numbered.useParams();
    const { tag } = numbered.useSearch();
    return <Listing raw={number} tag={tag} />;
  },
});
const reader = createRoute({
  getParentRoute: () => root,
  path: "/notes/$slug",
  notFoundComponent: () => <Failure missing />,
  validateSearch: (s: Record<string, unknown>): { tag?: string } => ({
    tag: validTag(s.tag),
  }),
  loader: async ({ params }) => {
    const n = bySlug.get(params.slug);
    if (!n) throw notFound();
    const load = bodies["../notes/" + n.file];
    if (!load) throw notFound();
    const module = await client.ensureQueryData({
      queryKey: ["note", n.slug],
      queryFn: load,
      staleTime: Infinity,
      retry: false,
      networkMode: "always",
    });
    if (typeof module.default !== "function") throw Error("Invalid note");
    return { n, Body: module.default };
  },
  component: Reader,
  pendingMs: 120,
  pendingMinMs: 150,
  pendingComponent: () => (
    <div className="center" role="status">
      <LoaderCircle className="motion-safe:animate-spin" size={32} />
      Loading note…
    </div>
  ),
  errorComponent: () => <Failure />,
});
const tags = createRoute({
  getParentRoute: () => root,
  path: "/tag",
  component: lazyRouteComponent(
    () => import("./pages/TagDirectory"),
    "TagDirectory",
  ),
  errorComponent: () => <Failure section="tag directory" />,
});
export const router = createRouter({
  basepath: import.meta.env.BASE_URL,
  routeTree: root.addChildren([home, numbered, reader, tags]),
  scrollRestoration: true,
});
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
