import { resolve } from "node:path";
import { normalizePath, type Plugin } from "vite";
import type { catalog } from "./catalog.ts";
import { size } from "../src/lib/pagination.ts";

export function splitCatalog(entries: ReturnType<typeof catalog>) {
  const groups = new Map<string, typeof entries>();
  const metadata = new Map<string, string>();
  const imports = new Map<string, string>();

  entries.forEach(({ file, ...note }, position) => {
    if (
      !/^[\p{L}\p{M}\p{N}]+(?:-[\p{L}\p{M}\p{N}]+)*$/u.test(note.slug) ||
      imports.has(note.slug)
    )
      throw Error("Invalid or duplicate article slug in " + file);
    if (!/^[^/\\?#\u0000-\u001f\u007f]+\.mdx$/u.test(file))
      throw Error("Invalid article filename: " + file);
    const id = normalizePath(resolve("notes", file));
    if (metadata.has(id)) throw Error("Duplicate article file: " + file);
    imports.set(note.slug, "/notes/" + file);
    const key = note.tag.toLowerCase();
    const items = groups.get(key) ?? [];
    const info = { ...note, position, tagPosition: items.length };
    metadata.set(id, JSON.stringify(info));
    items.push(entries[position]);
    groups.set(key, items);
  });

  const cards = (items: typeof entries) =>
    items.map(({ slug, title, date, tag }) => ({ slug, title, date, tag }));
  const parts: string[] = [];
  function partition(items: typeof entries) {
    const offset = parts.length;
    for (let i = 0; i < items.length; i += size)
      parts.push(JSON.stringify(cards(items.slice(i, i + size))));
    return offset;
  }
  partition(entries);
  const topics = Array.from(groups, ([key, items]) => ({
    key,
    label: items[0].tag,
    count: items.length,
    offset: partition(items),
  }));

  const plugin: Plugin = {
    name: "folio-catalog",
    resolveId(id) {
      if (
        id === "virtual:folio-notes" ||
        id === "virtual:folio-pages" ||
        /^virtual:folio-part-\d+$/.test(id)
      )
        return "\0" + id;
    },
    load(id) {
      if (id === "\0virtual:folio-notes") {
        const loaders = Array.from(
          imports,
          ([slug, source]) =>
            `[${JSON.stringify(slug)}, () => import(${JSON.stringify(source)})]`,
        );
        return `export default new Map([${loaders.join(",")}])`;
      }
      if (id === "\0virtual:folio-pages") {
        const imports = parts.map((_, i) =>
          i === 0 ? "null" : `() => import("virtual:folio-part-${i}")`,
        );
        return `export default [${imports.join(",")}]`;
      }
      const match = /^\0virtual:folio-part-(\d+)$/.exec(id);
      if (!match) return;
      const data = parts[Number(match[1])];
      if (!data) throw Error("Missing Folio listing chunk");
      return "export default " + data;
    },
    transform(code, id) {
      const data = metadata.get(normalizePath(id.split("?")[0]));
      if (data)
        return {
          code: code + "\nexport const folioNote = " + data + ";\n",
          map: null,
        };
    },
  };
  return {
    plugin,
    summary: {
      count: entries.length,
      topics,
      first: cards(entries.slice(0, size)),
    },
  };
}
