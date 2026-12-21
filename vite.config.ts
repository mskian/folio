import { pageCount } from "./src/lib/pagination.ts";
import { parseOrigin } from "./build/origin.ts";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import frontmatter from "remark-frontmatter";
import { catalog } from "./build/catalog.ts";
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";

export default defineConfig(({ mode }) => {
  const entries = catalog();
  const pages = process.env.PAGES_URL ? new URL(process.env.PAGES_URL) : undefined;
  if (pages && (pages.username || pages.password || pages.search || pages.hash ||
      !/^\/(?:[a-zA-Z0-9._-]+\/?){0,1}$/.test(pages.pathname))) {
    throw new Error("Invalid GitHub Pages address");
  }
  const base = pages ? pages.pathname.replace(/\/?$/, "/") : "/";
  const origin = parseOrigin(
    pages?.origin ?? loadEnv(mode, process.cwd(), "SITE_URL").SITE_URL,
  );
  return {
    base,
    define: {
      __NOTES__: JSON.stringify(entries),
      __ORIGIN__: JSON.stringify(origin),
    },
    plugins: [
      mdx({ remarkPlugins: [frontmatter] }),
      react(),
      tailwind(),
      {
        name: "static-notes",
        configureServer(server) {
          server.watcher.on("all", (_, path) => {
            if (path.endsWith(".mdx")) void server.restart();
          });
        },
        apply: "serve",
      },
      {
        name: "note-pages",
        apply: "build",
        writeBundle() {
          const template = readFileSync("dist/index.html", "utf8");
          const html = (path: string) =>
            template.replace(
              "</head>",
              () =>
                (path
                  ? origin
                    ? '<link rel="canonical" href="' +
                      new URL(base + path.slice(1), origin).href +
                      '" />'
                    : ""
                  : '<meta name="robots" content="noindex" />') + "</head>",
            );
          writeFileSync("dist/index.html", html("/"));
          mkdirSync("dist/tag", { recursive: true });
          writeFileSync(
            "dist/tag/index.html",
            html("/tag")
              .replace("Folio · Notes", "Tags · Folio")
              .replace(
                "Browse Folio notes by topic and date.",
                "Explore all tags and their note counts in Folio.",
              ),
          );
          mkdirSync("dist/page", { recursive: true });
          writeFileSync(
            "dist/404.html",
            html("")
              .replace("Folio · Notes", "Page not found · Folio")
              .replace(
                '<div id="root"></div>',
                `<div id="root"><h1>404 · Page not found</h1><a href="${base}">Back to home</a></div>`,
              ),
          );
          writeFileSync("dist/page/index.html", readFileSync("dist/404.html"));
          for (let page = 1; page <= pageCount(entries.length); page++) {
            const dir = "dist/page/" + page;
            mkdirSync(dir, { recursive: true });
            writeFileSync(
              dir + "/index.html",
              page === 1
                ? html("/")
                : html("/page/" + page).replace(
                    "Folio · Notes",
                    "Page " + page + " · Folio",
                  ),
            );
          }
          for (const { slug, title, description } of entries) {
            const dir = "dist/notes/" + slug;
            mkdirSync(dir, { recursive: true });
            const escape = (text: string) =>
              text
                .replaceAll("&", "&amp;")
                .replaceAll("<", "&lt;")
                .replaceAll(">", "&gt;")
                .replaceAll('"', "&quot;");
            writeFileSync(
              dir + "/index.html",
              html("/notes/" + encodeURIComponent(slug))
                .replace("Folio · Notes", () => escape(title) + " · Folio")
                .replace("Browse Folio notes by topic and date.", () =>
                  escape(description),
                ),
            );
          }
        },
      },
    ],
  };
});
