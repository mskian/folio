import { format } from "../src/lib/date";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";
import type { MDXContent } from "mdx/types";
import {
  directory,
  tagMeta,
  TagPagination,
  tagPages,
  tagSize,
} from "../src/pages/TagDirectory";
import { groups, listMeta, notes, topics } from "../src/data/notes";
import { pageCount, size } from "../src/lib/pagination";
import { components } from "../src/components/NoteLink";

declare const __ORIGIN__: string;
const bodies = import.meta.glob<{ default: MDXContent }>("../notes/*.mdx");
const base = import.meta.env.BASE_URL;
const href = (path: string) => base + (path === "/" ? "" : path.slice(1) + "/");
const notePath = (slug: string) => "/notes/" + slug;
type Meta = { path: string; title: string; description: string };
type Entry = Meta & { content: () => ReactNode | Promise<ReactNode> };
export const pages = new Map<string, Entry>();

function add(meta: Meta, content: Entry["content"]) {
  if (pages.has(meta.path)) throw Error("Duplicate path " + meta.path);
  pages.set(meta.path, { ...meta, content });
}

function pager(i: number, total: number, path: (page: number) => string) {
  if (total < 2) return null;
  return (
    <nav className="pager flex gap-5 mt-9">
      {i > 1 && (
        <a rel="prev" href={href(path(i - 1))}>
          Previous
        </a>
      )}
      <span>
        Page {i} of {total}
      </span>
      {i < total && (
        <a rel="next" href={href(path(i + 1))}>
          Next
        </a>
      )}
    </nav>
  );
}

for (const tag of [undefined, ...topics]) {
  const list = tag ? groups.get(tag)! : notes;
  const total = pageCount(list.length);
  for (let i = 1; i <= total; i++) {
    add(listMeta(i, tag), () => (
      <>
        <h1 className="text-4xl sm:text-5xl font-bold mt-10 mb-6">
          {tag ? list[0].tag : "All notes"}
        </h1>
        <a className="tag-toggle mb-7" href={href("/tag")}>
          {tag ? list[0].tag : "All tags"} ({list.length})
        </a>
        <nav
          className="mb-7 flex flex-wrap gap-2 chips"
          aria-label="Tags"
          data-open="false"
        >
          <a href={base}>All {notes.length}</a>
          {topics.map((key) => (
            <a key={key} href={href(listMeta(1, key).path)}>
              {groups.get(key)![0].tag} {groups.get(key)!.length}
            </a>
          ))}
        </nav>
        <section className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.slice((i - 1) * size, i * size).map((n) => (
            <a
              key={n.slug}
              className="card flex flex-col justify-between min-h-60 gap-7 p-6 rounded-3xl"
              href={href(notePath(n.slug))}
            >
              {n.tag}
              <h2 className="text-[1.7rem] leading-tight font-semibold tracking-tight">
                {n.title}
              </h2>
              <time dateTime={n.date}>{format.format(new Date(n.date))}</time>
            </a>
          ))}
        </section>
        {!list.length && <p>No notes yet.</p>}
        {pager(i, total, (page) => listMeta(page, tag).path)}
      </>
    ));
  }
}

for (let i = 1; i <= tagPages; i++) {
  add(tagMeta(i), () => (
    <>
      <a className="back inline-flex mt-8" href={base}>
        All notes
      </a>
      <h1 className="text-4xl sm:text-5xl font-bold mt-7 mb-3">Tags</h1>
      <p className="tag-summary">
        {notes.length} {notes.length === 1 ? "note" : "notes"} across{" "}
        {groups.size} active {groups.size === 1 ? "tag" : "tags"}
      </p>
      <ul className="directory">
        {directory
          .slice((i - 1) * tagSize, i * tagSize)
          .map(({ key, label, count }) => (
            <li key={key}>
              {count ? (
                <a href={href(listMeta(1, key).path)}>
                  {label} ({count})
                </a>
              ) : (
                <div>{label} (0)</div>
              )}
            </li>
          ))}
      </ul>
      <TagPagination page={i} />
    </>
  ));
}

for (const n of notes) {
  add(
    {
      path: notePath(n.slug),
      title: n.title + " · Folio",
      description: n.description,
    },
    async () => {
      const { default: Body } = await bodies["../notes/" + n.file]();
      return (
        <article
          itemScope
          itemType="https://schema.org/BlogPosting"
          className="mx-auto max-w-2xl pt-10"
        >
          <a
            className="back inline-flex"
            href={href(listMeta(Math.floor(n.position / size) + 1).path)}
          >
            All notes
          </a>
          <div className="mt-12 flex items-center gap-3 flex-wrap text-sm">
            <a
              itemProp="articleSection"
              className="badge"
              href={href(listMeta(1, n.tag.toLowerCase()).path)}
            >
              {n.tag}
            </a>{" "}
            <time itemProp="datePublished" dateTime={n.date}>
              {format.format(new Date(n.date))}
            </time>
          </div>
          <meta itemProp="description" content={n.description} />
          <h1
            itemProp="headline"
            className="mt-4 mb-9 font-bold text-4xl sm:text-5xl"
          >
            {n.title}
          </h1>
          <div itemProp="articleBody" className="body">
            <Body components={components} />
          </div>
        </article>
      );
    },
  );
}

pages.set("/page/1", pages.get("/")!);
pages.set("/tag/page/1", pages.get("/tag")!);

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
  const content = renderToStaticMarkup(
    <div id="root">
      <main className="mx-auto max-w-6xl px-4 sm:px-10 pb-16">
        <header className="flex items-center justify-between min-h-[90px] py-5">
          <a className="text-2xl font-bold" href={base}>
            Folio
          </a>
          <a href={href("/tag")}>Tags</a>
        </header>
        {page ? (
          await page.content()
        ) : (
          <section role="alert" className="mx-auto max-w-lg text-center py-20">
            <span className="badge">404</span>
            <h1 className="text-3xl font-bold mt-5">Page not found</h1>
            <p className="my-5">This address doesn’t match a page in Folio.</p>
            <a className="badge" href={base}>
              Back to home
            </a>
          </section>
        )}
      </main>
    </div>,
  );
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
