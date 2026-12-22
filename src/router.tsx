import { LoaderCircle } from "lucide-react";
import type { MDXContent } from "mdx/types";
import {
  lazyRouteComponent,
  createRootRoute,
  createMemoryHistory,
  createRoute,
  createRouter,
  notFound,
} from "@tanstack/react-router";
import { bySlug, validTag, topicKeys } from "./data/notes";
import { Frame } from "./components/Frame";
import { PageError, Failure } from "./pages/Errors";
import { Listing } from "./pages/Home";
import { Reader } from "./pages/Reader";

const bodies = import.meta.glob<{ default: MDXContent }>("../notes/*.mdx");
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
const topicRoute = createRoute({
  getParentRoute: () => root,
  path: "/topic/$topic/$number",
  component: function Topic() {
    const { topic, number } = topicRoute.useParams();
    const tag = topicKeys.get(topic);
    return tag ? <Listing raw={number} tag={tag} /> : <PageError />;
  },
});
const reader = createRoute({
  getParentRoute: () => root,
  path: "/notes/$slug",
  notFoundComponent: () => <PageError />,
  validateSearch: (s: Record<string, unknown>): { tag?: string } => ({
    tag: validTag(s.tag),
  }),
  loader: async ({ params }) => {
    const n = bySlug.get(params.slug);
    if (!n) throw notFound();
    const load = bodies["../notes/" + n.file];
    if (!load) throw notFound();
    const module = await load();
    if (typeof module.default !== "function") throw Error("Invalid note");
    return { n, Body: module.default };
  },
  component: Reader,
  wrapInSuspense: true,
  staleTime: Infinity,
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
const tagPage = createRoute({
  getParentRoute: () => root,
  path: "/tag/page/$number",
  component: tags.options.component,
  errorComponent: tags.options.errorComponent,
});
const routeTree = root.addChildren([
  home,
  numbered,
  reader,
  tags,
  tagPage,
  topicRoute,
]);

export function makeRouter(url?: string) {
  return createRouter({
    history: url ? createMemoryHistory({ initialEntries: [url] }) : undefined,
    basepath: import.meta.env.BASE_URL,
    routeTree,
    trailingSlash: "always",
    scrollRestoration: !import.meta.env.SSR,
  });
}
declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof makeRouter>;
  }
}
