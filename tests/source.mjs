import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { preview } from "vite";
import { catalog } from "../build/catalog.ts";

test("direct page requests serve the matching static document", async () => {
  const server = await preview({
    preview: { host: "127.0.0.1", port: 0, open: false },
  });
  try {
    const base = server.config.base;
    const origin = "http://127.0.0.1:" + server.httpServer.address().port;
    const notes = catalog();
    const files = readdirSync("dist", { recursive: true }).filter((file) =>
      /(^|\/)index\.html$/.test(file),
    );
    assert.equal(
      files.filter((file) => file.startsWith("notes/")).length,
      notes.length,
    );
    for (const file of files) {
      const path = base + file.slice(0, -"index.html".length);
      const html = readFileSync("dist/" + file, "utf8");
      for (const url of new Set([path, path.slice(0, -1) || "/"])) {
        const response = await fetch(origin + url);
        assert.equal(response.status, 200, url);
        assert.equal(await response.text(), html, url);
      }
      const head = html.split("</head>")[0];
      assert.equal(head.match(/<title>/g)?.length, 1);
      assert.equal(head.match(/name="description"/g)?.length, 1);
      assert.equal(head.match(/rel="canonical"/g)?.length, 1);
      const canonical = head.match(/rel="canonical" href="([^"]+)"/)[1];
      const expected =
        path === base + "page/1/"
          ? base
          : path === base + "tag/page/1/"
            ? base + "tag/"
            : path;
      assert.equal(
        decodeURIComponent(new URL(canonical, origin).pathname),
        expected,
      );
      if (file.startsWith("notes/")) {
        const note = notes.find(
          (n) => file === "notes/" + n.slug + "/index.html",
        );
        const escape = (value) =>
          value
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#x27;");
        assert.ok(
          head.includes("<title>" + escape(note.title) + " · Folio</title>"),
        );
        assert.ok(
          head.includes(
            'name="description" content="' + escape(note.description) + '"',
          ),
        );
        assert.ok(html.includes('itemProp="articleBody"'));
        assert.ok(!html.includes('class="directory"'));
      }
    }
    const missing = readFileSync("dist/404.html", "utf8");
    assert.match(missing, /<title>Page not found · Folio<\/title>/);
    assert.match(missing, /name="robots" content="noindex"/);
    assert.ok(missing.includes('href="' + base + '">Back to home'));
    assert.doesNotMatch(missing, /rel="canonical"|modulepreload|type="module"/);
    for (const path of [
      "404.html",
      "notes/missing-test-note",
      "tag/page/0",
      "page/9999999",
      "unknown/nested/",
      "missing.html",
    ]) {
      const response = await fetch(origin + base + path);
      assert.equal(response.status, 404, path);
      assert.equal(await response.text(), missing, path);
    }
  } finally {
    await server.close();
  }
});
