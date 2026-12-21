import { shortCount } from "../lib/count";
import { ArrowLeft, TriangleAlert } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useMeta } from "../hooks/useMeta";
export function PageError({ pages }: { pages?: number }) {
  useMeta("Page not found · Folio", "This page does not exist.");
  return (
    <section role="alert" className="mx-auto max-w-lg text-center py-20">
      <span className="badge">
        <TriangleAlert size={18} />
        404
      </span>
      <h1 className="text-3xl font-bold mt-5">Page not found</h1>
      <p className="my-5">
        {pages
          ? pages === 1
            ? "Only page 1 is available for this list."
            : "Choose a whole page number from 1 to " +
              shortCount(pages) +
              " without leading zeros."
          : "This address doesn’t match a page in Folio."}
      </p>
      <Link to="/" search={{}} className="badge">
        <ArrowLeft size={18} />
        Back to home
      </Link>
    </section>
  );
}
export function Failure({
  missing = false,
  section = "note",
}: {
  missing?: boolean;
  section?: "note" | "tag directory";
}) {
  useMeta("Page unavailable · Folio", "Return to the notebook.");
  return (
    <div className="center" role="alert">
      <TriangleAlert />
      {missing ? "Note not found" : "Could not load the " + section + "."}
      {!missing && <button onClick={() => location.reload()}>Retry</button>}
      <Link to="/">All notes</Link>
    </div>
  );
}
