import { LoaderCircle } from "lucide-react";
import {
  lazyRouteComponent,
  createRootRoute,
  createMemoryHistory,
  createRoute,
  createRouter,
  notFound,
} from "@tanstack/react-router";
import { loadListing, validTag, topicKeys } from "./data/notes";
import { Frame } from "./components/Frame";
import { PageError, Failure } from "./pages/Errors";
import { Listing } from "./pages/Home";
import { Reader } from "./pages/Reader";

const listOptions = {
  staleTime: Infinity,
  errorComponent: () => <Failure section="note list" />,
};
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
  ...listOptions,
  loaderDeps: ({ search }) => ({ tag: search.tag, page: search.page }),
  loader: ({ deps }) => loadListing(deps.page ?? "1", deps.tag),
  component: function Index() {
    return <Listing data={home.useLoaderData()} />;
  },
});
const numbered = createRoute({
  getParentRoute: () => root,
  path: "/page/$number",
  validateSearch: (s: Record<string, unknown>): { tag?: string } => ({
    tag: validTag(s.tag),
  }),
  ...listOptions,
  loaderDeps: ({ search }) => ({ tag: search.tag }),
  loader: ({ params, deps }) => loadListing(params.number, deps.tag),
  component: function Numbered() {
    return <Listing data={numbered.useLoaderData()} />;
  },
});
const topicRoute = createRoute({
  getParentRoute: () => root,
  path: "/topic/$topic/$number",
  ...listOptions,
  loader: ({ params }) => {
    const tag = topicKeys.get(params.topic);
    if (!tag) throw notFound();
    return loadListing(params.number, tag);
  },
  component: function Topic() {
    return <Listing data={topicRoute.useLoaderData()} />;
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
    const { loadNote } = await import("./data/bodies");
    const result = await loadNote(params.slug);
    if (!result) throw notFound();
    return result;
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
