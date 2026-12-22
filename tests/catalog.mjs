import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { splitCatalog } from "../build/split.ts";
import { validateCards, validateNote } from "../src/data/validate.ts";

const card = {
  slug: "linux-1",
  title: "Linux",
  date: "2026-12-01",
  tag: "Linux",
};

test("listing slices validate count, topic, date, slug and uniqueness", () => {
  assert.deepEqual(validateCards([], 0), []);
  assert.deepEqual(validateCards([card], 1, "linux"), [card]);
  assert.throws(() => validateCards([card], 1, "code"));
  assert.throws(() => validateCards([card, card], 2));
  assert.throws(() => validateCards([], 1));
  for (const invalid of [
    null,
    { date: "2026-02-30" },
    { title: " " },
    { slug: "../x" },
    { tag: 3 },
  ]) {
    assert.throws(() =>
      validateCards([invalid === null ? invalid : { ...card, ...invalid }], 1),
    );
  }
});

test("note metadata must match the requested slug and positions", () => {
  const note = { ...card, description: "A note.", position: 2, tagPosition: 1 };
  assert.deepEqual(validateNote(note, card.slug), note);
  assert.throws(() => validateNote(note, "different"));
  for (const bad of [
    { description: "" },
    { position: -1 },
    { tagPosition: 3 },
    { position: 1.5 },
  ])
    assert.throws(() => validateNote({ ...note, ...bad }, card.slug));
});

test("homepage does not preload article modules or listing chunks", () => {
  const html = readFileSync("dist/index.html", "utf8");
  const head = html.split("</head>")[0];
  assert.doesNotMatch(
    head,
    /(?:href|src)="[^"]*assets\/(?:bodies-|_virtual_folio-part-)/,
  );
  assert.match(head, /type="module"/);
});

test("article loader rejects duplicate and invalid entries", () => {
  const entry = { ...card, file: "linux-1.mdx", description: "Linux." };
  assert.throws(
    () => splitCatalog([entry, { ...entry, file: "copy.mdx" }]),
    /duplicate article slug/,
  );
  assert.throws(
    () => splitCatalog([entry, { ...entry, slug: "copy" }]),
    /Duplicate article file/,
  );
  for (const slug of ["", "../linux", "linux--1", "linux/1"])
    assert.throws(() => splitCatalog([{ ...entry, slug }]), /article slug/);
  for (const file of [
    "../x.mdx",
    "x.mdx?raw",
    "x#y.mdx",
    "dir\\x.mdx",
    "note.js",
  ])
    assert.throws(() => splitCatalog([{ ...entry, file }]), /filename/);
});

test("generated imports use only catalog slugs and quoted paths", () => {
  const entry = {
    ...card,
    slug: "தமிழ்",
    file: 'தமிழ் "note".mdx',
    description: "Test.",
  };
  const { plugin } = splitCatalog([entry]);
  const source = plugin.load(plugin.resolveId("virtual:folio-notes"));
  assert.ok(source.includes(JSON.stringify(entry.slug)));
  assert.ok(
    source.includes(`import(${JSON.stringify("/notes/" + entry.file)})`),
  );
  assert.equal(
    splitCatalog([]).plugin.load("\0virtual:folio-notes"),
    "export default new Map([])",
  );
});
