import type { MDXContent } from "mdx/types";
import { groups, total } from "./notes";
import { validateNote } from "./validate";

declare const __NOTE_FILES__: [string, string][];
const files = new Map(__NOTE_FILES__);
const bodies = import.meta.glob<{ default: MDXContent; folioNote: unknown }>(
  "../../notes/*.mdx",
);

export async function loadNote(slug: string) {
  const file = files.get(slug);
  if (!file) return;
  const load = bodies["../../notes/" + file];
  if (!load) throw Error("Missing article module");
  const module = await load();
  if (typeof module.default !== "function")
    throw Error("Invalid article module");
  const n = validateNote(module.folioNote, slug);
  const group = groups.get(n.tag.toLowerCase());
  if (!group || n.position >= total || n.tagPosition >= group.count)
    throw Error("Invalid article position");
  return { n, Body: module.default };
}
