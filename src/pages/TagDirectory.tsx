import { PageError } from "./Errors";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowUpRight, ArrowLeft, ArrowRight } from "lucide-react";
import { Count } from "../components/Count";
import { useMeta } from "../hooks/useMeta";
import { icons, iconFor } from "../data/tags";
import { groups, notes, topics, listLink } from "../data/notes";

const labels = new Map([
  ["ai", "AI"],
  ["iot", "IoT"],
  ["devops", "DevOps"],
]);
export const directory = Array.from(
  new Set([...Object.keys(icons), ...topics]),
  (key) => {
    const items = groups.get(key);
    return {
      key,
      label:
        labels.get(key) ??
        items?.[0].tag ??
        key.charAt(0).toUpperCase() + key.slice(1),
      Icon: iconFor(key),
      count: items?.length ?? 0,
    };
  },
).sort(
  (a, b) =>
    Number(!!b.count) - Number(!!a.count) ||
    a.label.localeCompare(b.label, "en"),
);

export const tagSize = 12;
export const tagPages = Math.max(1, Math.ceil(directory.length / tagSize));
export const tagMeta = (page: number) => ({
  title: page === 1 ? "Tags · Folio" : `Tags · Page ${page} · Folio`,
  description: `Explore all tags and their note counts in Folio. Page ${page} of ${tagPages}.`,
  path: page === 1 ? "/tag" : "/tag/page/" + page,
});

export function TagDirectory() {
  const raw = useParams({ strict: false }).number ?? "1";
  const page = Number(raw);
  if (
    !/^[1-9][0-9]*$/.test(raw) ||
    !Number.isSafeInteger(page) ||
    page > tagPages
  )
    return <PageError pages={tagPages} />;
  return <Directory page={page} />;
}

function Directory({ page }: { page: number }) {
  const meta = tagMeta(page);
  useMeta(meta.title, meta.description, meta.path);
  return (
    <section className="enter mt-8">
      <Link className="back inline-flex items-center gap-2" to="/">
        <ArrowLeft size={18} />
        All notes
      </Link>
      <div className="flex items-center gap-3 mt-7 mb-3">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Tags</h1>
        <span className="badge">
          <Count n={directory.length} />
        </span>
      </div>
      <p className="tag-summary">
        <Count n={notes.length} /> {notes.length === 1 ? "note" : "notes"}{" "}
        across <Count n={groups.size} /> active{" "}
        {groups.size === 1 ? "tag" : "tags"}
      </p>
      <ul className="directory">
        {directory
          .slice((page - 1) * tagSize, page * tagSize)
          .map(({ key, label, Icon, count }) => {
            const content = (
              <>
                <i>
                  <Icon size={21} />
                </i>
                <div>
                  <h2>{label}</h2>
                  <small>
                    <Count n={count} /> {count === 1 ? "note" : "notes"}
                  </small>
                </div>
                {count > 0 && <ArrowUpRight size={18} />}
              </>
            );
            return (
              <li key={key}>
                {count ? (
                  <Link {...listLink(1, key)}>{content}</Link>
                ) : (
                  <div>{content}</div>
                )}
              </li>
            );
          })}
      </ul>
      <TagPagination page={page} />
    </section>
  );
}

export function TagPagination({ page }: { page: number }) {
  if (tagPages < 2 || !Number.isSafeInteger(page) || page < 1 || page > tagPages)
    return null;

  function control(rel: "prev" | "next") {
    const previous = rel === "prev";
    const target = page + (previous ? -1 : 1);
    const label = previous ? "Previous tag page" : "Next tag page";
    const Icon = previous ? ArrowLeft : ArrowRight;
    const icon = <Icon size={22} aria-hidden="true" />;
    const props = { rel, "aria-label": label, title: label };

    if (target < 1 || target > tagPages)
      return (
        <button type="button" disabled aria-label={label}>
          {icon}
        </button>
      );

    if (import.meta.env.SSR) {
      const href = import.meta.env.BASE_URL + tagMeta(target).path.slice(1) + "/";
      return (
        <a {...props} href={href}>
          {icon}
        </a>
      );
    }

    return target === 1 ? (
      <Link {...props} to="/tag/">
        {icon}
      </Link>
    ) : (
      <Link
        {...props}
        to="/tag/page/$number/"
        params={{ number: String(target) }}
      >
        {icon}
      </Link>
    );
  }

  return (
    <nav
      aria-label="Tag pagination"
      className="pager flex justify-center items-center gap-5 mt-9"
    >
      {control("prev")}
      <span aria-live="polite" aria-atomic="true">
        Page {page} of {tagPages}
      </span>
      {control("next")}
    </nav>
  );
}
