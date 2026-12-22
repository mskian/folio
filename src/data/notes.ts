export const homeDescription =
  "Browse practical notes, command-line examples and step-by-step guides on Linux, Docker and development tools, organized by topic and date.";
declare const __NOTES__: {
  slug: string;
  file: string;
  title: string;
  date: string;
  tag: string;
  description: string;
}[];
const notes = __NOTES__.map((note, position) => ({ ...note, position }));
type Note = (typeof notes)[number];
const bySlug = new Map(notes.map((n) => [n.slug, n]));
const groups = new Map<string, Note[]>();
const positions = new Map<string, number>();
for (const note of notes) {
  const key = note.tag.toLowerCase();
  if (!groups.has(key)) groups.set(key, []);
  positions.set(note.slug, groups.get(key)!.length);
  groups.get(key)!.push(note);
}
const topics = [...groups.keys()].sort();
const validTag = (v: unknown) =>
  typeof v === "string" && groups.has(v.toLowerCase())
    ? v.toLowerCase()
    : undefined;
export { notes, groups, topics, bySlug, validTag };
export type { Note };
export const indexInTag = (slug: string) => positions.get(slug) ?? 0;

export const topicId = (key: string) =>
  /^[a-z0-9][a-z0-9-]*$/.test(key)
    ? key
    : "~" + Array.from(key, (c) => c.codePointAt(0)!.toString(16)).join("-");
export const topicKeys = new Map(topics.map((key) => [topicId(key), key]));
export function listMeta(page: number, tag?: string) {
  const label = tag && groups.get(tag)?.[0].tag;
  return {
    path: tag
      ? "/topic/" + topicId(tag) + "/" + page
      : page === 1
        ? "/"
        : "/page/" + page,
    title: label
      ? `${label} notes · Page ${page} · Folio`
      : page === 1
        ? "Folio · Notes"
        : `Page ${page} · Folio`,
    description: label
      ? `Browse ${label} notes in Folio. Page ${page}.`
      : page === 1
        ? homeDescription
        : `Browse older Folio notes by topic and date. Page ${page}.`,
  };
}

export function listLink(page: number, tag?: string) {
  if (tag)
    return {
      to: "/topic/$topic/$number/" as const,
      params: { topic: topicId(tag), number: String(page) },
    };
  if (page === 1) return { to: "/" as const, search: {} };
  return {
    to: "/page/$number/" as const,
    params: { number: String(page) },
    search: {},
  };
}
