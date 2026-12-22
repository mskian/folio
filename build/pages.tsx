import { Suspense } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { RouterProvider } from "@tanstack/react-router";
import { makeRouter } from "../src/router";
import { tagMeta, tagPages } from "../src/pages/TagDirectory";
import { groups, listMeta, topics } from "../src/data/notes";
import { pageCount } from "../src/lib/pagination";

declare const __NOTES__: ReturnType<typeof import("./catalog").catalog>;
const notes = __NOTES__;
export const bySlug = new Map(notes.map((n) => [n.slug, n]));
declare const __ORIGIN__: string;
const base = import.meta.env.BASE_URL;
const href = (path: string) => base + (path === "/" ? "" : path.slice(1) + "/");
type Meta = { path: string; title: string; description: string };
export const pages = new Map<string, Meta>();

function add(meta: Meta) {
  if (pages.has(meta.path)) throw Error("Duplicate path " + meta.path);
  pages.set(meta.path, meta);
}

for (const tag of [undefined, ...topics]) {
  const total = pageCount(tag ? groups.get(tag)!.count : notes.length);
  for (let i = 1; i <= total; i++) add(listMeta(i, tag));
}

for (let i = 1; i <= tagPages; i++) add(tagMeta(i));

for (const note of notes) {
  add({
    path: "/notes/" + note.slug,
    title: note.title + " · Folio",
    description: note.description,
  });
}

pages.set("/page/1", pages.get("/")!);
pages.set("/tag/page/1", pages.get("/tag")!);

function missingPage() {
  return renderToStaticMarkup(
    <div id="root">
      <main className="mx-auto max-w-6xl px-4 sm:px-10 pb-16">
        <header className="flex items-center justify-between min-h-[90px] py-5">
          <a className="text-2xl font-bold" href={base}>
            Folio
          </a>
          <a href={href("/tag")}>Tags</a>
        </header>
        <section role="alert" className="mx-auto max-w-lg text-center py-20">
          <span className="badge">404</span>
          <h1 className="text-3xl font-bold mt-5">Page not found</h1>
          <p className="my-5">This address doesn’t match a page in Folio.</p>
          <a className="badge" href={base}>
            Back to home
          </a>
        </section>
      </main>
    </div>,
  );
}

async function renderPage(path: string) {
  const url = encodeURI(href(path));
  const router = makeRouter(url);
  await router.load();
  const matches = router.state.matches;
  if (matches.length < 2 || matches.some((m) => m.status !== "success"))
    throw Error("Route failed to load for " + path);

  const html = renderToString(
    <Suspense fallback={null}>
      <RouterProvider router={router} />
    </Suspense>,
  );
  if (
    !html.includes("<h1") ||
    html.includes("<!--$!-->") ||
    html.includes("<!--$?-->") ||
    (path.startsWith("/notes/") && !html.includes('itemProp="articleBody"'))
  )
    throw Error("Incomplete page for " + path);
  return `<div id="root" data-hydrate="${url}">${html}</div>`;
}

export async function render(template: string, path: string) {
  const page = pages.get(path);
  const canonical = new URL(
    href(page?.path ?? "/"),
    __ORIGIN__ || "https://folio.invalid",
  );
  const head = renderToStaticMarkup(
    <>
      <title>{page?.title ?? "Page not found · Folio"}</title>
      <meta
        name="description"
        content={page?.description ?? "This page does not exist."}
      />
      {page ? (
        <link
          rel="canonical"
          href={__ORIGIN__ ? canonical.href : canonical.pathname}
        />
      ) : (
        <meta name="robots" content="noindex" />
      )}
    </>,
  );
  const content = page ? await renderPage(path) : missingPage();
  if (
    /<script(?:\s|>)/i.test(content) ||
    /itemProp="articleBody"[^>]*>\s*<\/div>/.test(content)
  )
    throw Error("Invalid content for " + path);
  const marker = '<meta name="folio-head"';
  const start = template.indexOf(marker);
  const root = '<div id="root"></div>';
  if (start < 0 || !template.includes(root))
    throw Error("Missing HTML template markers");
  return (
    template.slice(0, start) +
    head +
    template.slice(template.indexOf(">", start) + 1)
  ).replace(root, () => content);
}
