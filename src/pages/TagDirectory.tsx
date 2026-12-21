import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ArrowLeft } from "lucide-react";
import { Count } from "../components/Count";
import { useMeta } from "../hooks/useMeta";
import { icons, iconFor } from "../data/tags";
import { groups, notes, topics } from "../data/notes";

const labels = new Map([
  ["ai", "AI"],
  ["iot", "IoT"],
  ["devops", "DevOps"],
]);
const directory = Array.from(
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

export function TagDirectory() {
  useMeta(
    "Tags · Folio",
    "Explore all tags and their note counts in Folio.",
    "/tag",
  );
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
        {directory.map(({ key, label, Icon, count }) => {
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
                <Link to="/" search={{ tag: key }}>
                  {content}
                </Link>
              ) : (
                <div>{content}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
