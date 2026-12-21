import { parse } from "yaml";
import { readFileSync, readdirSync } from "node:fs";
export function catalog() {
  const seen = new Set<string>();
  return readdirSync("notes")
    .filter((f) => f.endsWith(".mdx"))
    .map((file) => {
      const slug = file
        .slice(0, -4)
        .normalize("NFC")
        .toLowerCase()
        .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "");
      if (!slug || seen.has(slug))
        throw Error("Empty or duplicate slug in " + file);
      seen.add(slug);
      const match = readFileSync("notes/" + file, "utf8").match(
        /^---\r?\n([\s\S]*?)\r?\n---\s*([\s\S]*)$/,
      );
      if (!match?.[2]) throw Error("Missing frontmatter or body in " + file);
      const { title, tag, date, description } = parse(match[1]) ?? {};
      if (
        ![title, tag, date].every((x) => typeof x === "string" && x.trim()) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        isNaN(Date.parse(date)) ||
        new Date(date).toISOString().slice(0, 10) !== date
      )
        throw Error("Invalid title, tag or date in " + file);
      const excerpt = match[2]
        .replace(/```[\s\S]*?```/g, " ")
        .replace(/^(import |export |#).*/gm, " ")
        .replace(/<[^>]*>|\{[^}]*\}/g, " ")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`>]/g, "")
        .replace(/\s+/g, " ")
        .trim();
      const summary =
        (typeof description === "string" && description.trim()) ||
        excerpt ||
        title;
      return {
        slug,
        file,
        title: title.trim(),
        tag: tag.trim(),
        date,
        description: Array.from(summary).slice(0, 160).join(""),
      };
    })
    .sort((a, b) => b.date.localeCompare(a.date));
}
