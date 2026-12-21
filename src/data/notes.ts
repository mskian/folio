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
