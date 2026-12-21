import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Tags,
  ChevronDown,
  Layers,
  CalendarDays,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMeta } from "../hooks/useMeta";
import { iconFor } from "../data/tags";
import { format } from "../lib/date";
import { useState, useRef } from "react";
import { size, pageCount } from "../lib/pagination";
import { notes, groups, topics } from "../data/notes";
import { Count } from "../components/Count";
import { PageError } from "./Errors";
export function Listing({ raw, tag }: { raw: string; tag?: string }) {
  const pages = pageCount((groups.get(tag ?? "") ?? notes).length);
  const page = Number(raw);
  if (!/^[1-9][0-9]*$/.test(raw) || !Number.isSafeInteger(page) || page > pages)
    return <PageError pages={pages} />;
  return <Home page={page} tag={tag} />;
}
function Home({ page, tag }: { page: number; tag?: string }) {
  const path = page === 1 ? "/" : "/page/" + page;
  const filter = tag ? "?" + new URLSearchParams({ tag }).toString() : "";
  useMeta(
    page === 1 ? "Folio · Notes" : "Page " + page + " · Folio",
    undefined,
    path + filter,
  );
  const [expanded, setExpanded] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  function closeTags() {
    if (expanded) {
      toggle.current?.focus({ preventScroll: true });
      setExpanded(false);
    }
  }
  const list = groups.get(tag ?? "") ?? notes;
  const pages = pageCount(list.length);
  return (
    <>
      <div className="flex items-center gap-3 mt-10 mb-6">
        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight">
          {tag ? list[0].tag : "All notes"}
        </h1>
        <span className="badge">
          <Count n={list.length} />
        </span>
      </div>
      <div
        className="mb-7"
        onKeyDown={(event) => {
          if (event.key === "Escape") closeTags();
        }}
      >
        <button
          className="tag-toggle"
          ref={toggle}
          aria-controls="tag-list"
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          <Tags size={18} />
          {tag ? list[0].tag : "All tags"}
          <Count n={list.length} />
          <ChevronDown size={18} />
        </button>
        <nav
          id="tag-list"
          aria-label="Tags"
          data-open={expanded}
          className="chips flex flex-wrap gap-2"
        >
          <Link
            to="/"
            search={{}}
            onClick={closeTags}
            data-selected={!tag ? "true" : undefined}
          >
            <Layers size={16} />
            All <Count n={notes.length} />
          </Link>
          {topics.map((key) => {
            const items = groups.get(key)!;
            const Icon = iconFor(key);
            return (
              <Link
                key={key}
                to="/"
                search={{ tag: key }}
                onClick={closeTags}
                data-selected={tag === key ? "true" : undefined}
              >
                <Icon size={16} />
                {items[0].tag}
                <Count n={items.length} />
              </Link>
            );
          })}
        </nav>
      </div>
      <section
        key={JSON.stringify([page, tag])}
        className="enter grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
      >
        {list.slice((page - 1) * size, page * size).map((n) => {
          const Icon = iconFor(n.tag);
          return (
            <Link
              key={n.slug}
              to="/notes/$slug"
              params={{ slug: n.slug }}
              search={{ tag }}
              className="card flex flex-col items-start justify-between min-h-60 p-6 rounded-3xl gap-7"
            >
              <div className="w-full flex justify-between items-center gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <i>
                    <Icon size={20} />
                  </i>
                  {n.tag}
                </span>
                <ArrowUpRight size={23} />
              </div>
              <h2 className="text-[1.7rem] leading-tight font-semibold tracking-tight">
                {n.title}
              </h2>
              <time
                className="flex items-center gap-2 text-sm"
                dateTime={n.date}
              >
                <CalendarDays size={15} />
                {format.format(new Date(n.date))}
              </time>
            </Link>
          );
        })}
      </section>
      {!notes.length && <p>No notes yet.</p>}
      <nav
        aria-label="Pagination"
        className="pager flex justify-center gap-5 items-center mt-9 text-sm"
      >
        {page > 1 ? (
          <Link
            aria-label="Previous page"
            to="/page/$number"
            params={{ number: String(page - 1) }}
            search={{ tag }}
          >
            <ArrowLeft />
          </Link>
        ) : (
          <button disabled aria-label="Previous page">
            <ArrowLeft />
          </button>
        )}
        <div aria-live="polite" className="text-center">
          Page <Count n={page} /> of <Count n={pages} />
          <small className="block mt-1">
            {tag && (
              <>
                <Count n={list.length} /> of{" "}
              </>
            )}
            <Count n={notes.length} /> {notes.length === 1 ? "note" : "notes"}
          </small>
        </div>
        {page < pages ? (
          <Link
            aria-label="Next page"
            to="/page/$number"
            params={{ number: String(page + 1) }}
            search={{ tag }}
          >
            <ArrowRight />
          </Link>
        ) : (
          <button disabled aria-label="Next page">
            <ArrowRight />
          </button>
        )}
      </nav>
    </>
  );
}
