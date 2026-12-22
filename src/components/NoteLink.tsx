import type { ComponentProps } from "react";
import { noteHref } from "../lib/links";

function NoteLink({
  children,
  href,
  title,
  id,
  className,
  "aria-label": label,
}: ComponentProps<"a">) {
  const url = noteHref(href);
  if (!url) return <>{children}</>;
  return (
    <a
      href={url}
      title={title}
      id={id}
      className={className}
      aria-label={label}
      rel="nofollow noopener noreferrer"
      target="_blank"
    >
      {children}
    </a>
  );
}

export const components = { a: NoteLink, NoteAnchor: NoteLink };
