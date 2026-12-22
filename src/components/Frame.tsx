import { NotebookPen, Tags } from "lucide-react";
import { Link, Outlet } from "@tanstack/react-router";
import { ThemeSwitch } from "./ThemeSwitch";
export function Frame() {
  return (
    <main className="mx-auto max-w-6xl px-4 sm:px-10 pb-16">
      <header className="flex items-center justify-between py-5">
        <Link
          to="/"
          className="flex items-center gap-2 text-2xl font-bold tracking-tight"
        >
          <NotebookPen size={26} />
          Folio
        </Link>
        <div className="header-tools">
          <Link
            className="tag-nav"
            to="/tag/"
            aria-label="Browse tags"
            title="Browse tags"
          >
            <Tags size={18} />
            <span>Tags</span>
          </Link>
          <ThemeSwitch />
        </div>
      </header>
      <Outlet />
    </main>
  );
}
