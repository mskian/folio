import loaders from "virtual:folio-notes";
import { groups, total } from "./notes";
import { validateNote } from "./validate";

export async function loadNote(slug: string) {
  const load = loaders.get(slug);
  if (!load) return;
  const module = await load();
  if (typeof module.default !== "function")
    throw Error("Invalid article module");
  const n = validateNote(module.folioNote, slug);
  const group = groups.get(n.tag.toLowerCase());
  if (!group || n.position >= total || n.tagPosition >= group.count)
    throw Error("Invalid article position");
  return { n, Body: module.default };
}
