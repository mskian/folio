import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";

function route(url: string, base: string) {
  const raw = url.split("?")[0];
  if (raw === base.slice(0, -1)) return "/";
  if (!raw.startsWith(base) || raw.includes(".") || raw.includes("@")) return;
  try {
    const path = decodeURIComponent(raw.slice(base.length - 1));
    if (!/^\/[\p{L}\p{M}\p{N}~/-]*$/u.test(path)) return;
    return path.replace(/\/$/, "") || "/";
  } catch {
    return;
  }
}

export function servePages(base: string): Plugin {
  return {
    name: "folio-pages",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const path =
          req.url?.split("?")[0] === base + "404.html"
            ? "/404"
            : route(req.url ?? "", base);
        if (!path || !["GET", "HEAD"].includes(req.method ?? "")) return next();
        try {
          const { pages, render } =
            await server.ssrLoadModule("/build/pages.tsx");
          const template = await server.transformIndexHtml(
            req.url!,
            readFileSync("index.html", "utf8"),
          );
          const html = await render(template, path);
          res.writeHead(pages.has(path) ? 200 : 404, {
            "Content-Type": "text/html; charset=utf-8",
          });
          res.end(html);
        } catch (error) {
          next(error);
        }
      });
    },
    configurePreviewServer(server) {
      const missing = readFileSync(
        resolve(server.config.build.outDir, "404.html"),
      );
      function sendMissing(res: import("node:http").ServerResponse) {
        res.writeHead(404, {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store",
        });
        res.end(missing);
      }
      server.middlewares.use((req, res, next) => {
        if (req.url?.split("?")[0] === base + "404.html")
          return sendMissing(res);
        const path = route(req.url ?? "", base);
        if (path)
          req.url = req.url!.replace(/^[^?]+/, (raw) =>
            raw.replace(/\/?$/, "/index.html"),
          );
        next();
      });
      return () => {
        server.middlewares.use((req, res, next) => {
          if (req.method !== "GET" && req.method !== "HEAD") return next();
          sendMissing(res);
        });
      };
    },
  };
}
