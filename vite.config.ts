import { servePages } from "./build/serve.ts";
import { anchors } from "./build/anchors.ts";
import { parseOrigin } from "./build/origin.ts";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import mdx from "@mdx-js/rollup";
import frontmatter from "remark-frontmatter";
import { splitCatalog } from "./build/split.ts";
import { catalog } from "./build/catalog.ts";

export default defineConfig(({ mode, isSsrBuild, command }) => {
  const entries = catalog();
  const split = splitCatalog(entries);
  const pages = process.env.PAGES_URL
    ? new URL(process.env.PAGES_URL)
    : undefined;
  if (
    pages &&
    (pages.username ||
      pages.password ||
      pages.search ||
      pages.hash ||
      !/^\/(?:[a-zA-Z0-9._-]+\/?){0,1}$/.test(pages.pathname))
  ) {
    throw new Error("Invalid GitHub Pages address");
  }
  const base = pages ? pages.pathname.replace(/\/?$/, "/") : "/";
  const origin = parseOrigin(
    pages?.origin ?? loadEnv(mode, process.cwd(), "SITE_URL").SITE_URL,
  );
  return {
    base,
    appType: "mpa",
    build: isSsrBuild
      ? {
          copyPublicDir: false,
          reportCompressedSize: false,
        }
      : {
          manifest: true,
          rolldownOptions: {
            output: {
              codeSplitting: {
                groups: [
                  {
                    name: "react",
                    test: /node_modules\/(react|react-dom|scheduler)\//,
                    priority: 20,
                  },
                  {
                    name: "router",
                    test: /node_modules\/@tanstack\//,
                    priority: 10,
                  },
                ],
              },
            },
          },
        },
    define: {
      __NOTES__: JSON.stringify(
        isSsrBuild || command === "serve" ? entries : [],
      ),
      __NOTE_FILES__: JSON.stringify(split.files),
      __SUMMARY__: JSON.stringify(split.summary),
      __ORIGIN__: JSON.stringify(origin),
    },
    plugins: [
      servePages(base),
      mdx({ remarkPlugins: [frontmatter, anchors] }),
      split.plugin,
      react(),
      !isSsrBuild && tailwind(),
      {
        name: "static-notes",
        configureServer(server) {
          let timer: ReturnType<typeof setTimeout>;
          server.watcher.on("all", (_, path) => {
            if (!path.endsWith(".mdx")) return;
            clearTimeout(timer);
            timer = setTimeout(() => void server.restart(), 100);
          });
          server.httpServer?.once("close", () => clearTimeout(timer));
        },
        apply: "serve",
      },
    ],
  };
});
