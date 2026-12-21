import { ArrowLeft } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMeta } from "../hooks/useMeta";
import { iconFor } from "../data/tags";
import { format } from "../lib/date";
import { size } from "../lib/pagination";
import { indexInTag } from "../data/notes";
import { getRouteApi } from "@tanstack/react-router";
const reader = getRouteApi("/notes/$slug");
export function Reader() {
  const { n, Body } = reader.useLoaderData();
  useMeta(
    n.title + " · Folio",
    n.description,
    "/notes/" + encodeURIComponent(n.slug),
  );
  const { tag } = reader.useSearch();
  const filter = tag === n.tag.toLowerCase() ? tag : undefined;
  const position = filter ? indexInTag(n.slug) : n.position;
  const page = Math.floor(position / size) + 1;
  const Icon = iconFor(n.tag);
  return (
    <article key={n.slug} className="enter mx-auto max-w-2xl pt-10">
      <Link
        className="back inline-flex items-center gap-2"
        to="/page/$number"
        params={{ number: String(page) }}
        search={{ tag: filter }}
      >
        <ArrowLeft size={18} /> {filter ? n.tag : "All notes"}
      </Link>
      <div className="mt-12 flex items-center gap-3 flex-wrap text-sm">
        <Link className="badge" to="/" search={{ tag: n.tag.toLowerCase() }}>
          <Icon size={16} />
          {n.tag}
        </Link>
        <time dateTime={n.date}>{format.format(new Date(n.date))}</time>
      </div>
      <h1 className="mt-4 mb-9 font-bold text-4xl sm:text-5xl tracking-tight">
        {n.title}
      </h1>
      <div className="body">
        <Body />
      </div>
    </article>
  );
}
