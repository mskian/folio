import { mkdirSync, readFileSync, unlinkSync, writeFileSync } from "node:fs";
import type { Manifest } from "vite";
import { bySlug, pages, render } from "./pages";

const template = readFileSync("dist/index.html", "utf8");
const manifestPath = "dist/.vite/manifest.json";
const manifest: Manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
const base = import.meta.env.BASE_URL;

function pageTemplate(path: string) {
  const note = path.startsWith("/notes/")
    ? bySlug.get(path.slice(7))
    : undefined;
  const key = note
    ? "notes/" + note.file
    : path === "/tag" || path.startsWith("/tag/page/")
      ? "src/pages/TagDirectory.tsx"
      : undefined;
  if (!key) return template;
  const chunk = manifest[key];
  if (!chunk) throw Error("Missing browser module for " + key);
  const files = [chunk.file];
  if (note) {
    const reader = manifest["src/data/bodies.ts"];
    if (!reader) throw Error("Missing reader index");
    files.unshift(reader.file);
  }
  const link = files
    .map(
      (file) =>
        `<link rel="modulepreload" crossorigin href="${base}${encodeURI(file)}">`,
    )
    .join("");
  return template.replace("</head>", () => link + "</head>");
}

const errorTemplate = template
  .replace(/<script type="module"[^>]*><\/script>/g, "")
  .replace(/<link rel="modulepreload"[^>]*>/g, "");
writeFileSync("dist/404.html", await render(errorTemplate, "/404"));

for (const path of pages.keys()) {
  const dir = path === "/" ? "dist" : "dist" + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/index.html", await render(pageTemplate(path), path));
}
unlinkSync(manifestPath);
