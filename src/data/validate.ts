export type Card = { slug: string; title: string; date: string; tag: string };
type Note = Card & {
  description: string;
  position: number;
  tagPosition: number;
};

function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function card(value: unknown): value is Card {
  if (!value || typeof value !== "object") return false;
  const n = value as Partial<Card>;
  return (
    text(n.slug) &&
    /^[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*$/u.test(n.slug) &&
    text(n.title) &&
    text(n.tag) &&
    text(n.date) &&
    /^\d{4}-\d{2}-\d{2}$/.test(n.date) &&
    Number.isFinite(Date.parse(n.date)) &&
    new Date(n.date).toISOString().startsWith(n.date)
  );
}

export function validateCards(
  value: unknown,
  expected: number,
  tag?: string,
): Card[] {
  if (
    !Number.isSafeInteger(expected) ||
    expected < 0 ||
    !Array.isArray(value) ||
    value.length !== expected ||
    !value.every(
      (item) => card(item) && (!tag || item.tag.toLowerCase() === tag),
    ) ||
    new Set(value.map((item) => item.slug)).size !== expected
  )
    throw Error("Invalid listing metadata");
  return value;
}

export function validateNote(value: unknown, slug: string): Note {
  const note = value as Note;
  if (
    !card(value) ||
    note.slug !== slug ||
    !text(note.description) ||
    !Number.isSafeInteger(note.position) ||
    note.position < 0 ||
    !Number.isSafeInteger(note.tagPosition) ||
    note.tagPosition < 0 ||
    note.tagPosition > note.position
  )
    throw Error("Invalid note metadata");
  return note;
}
