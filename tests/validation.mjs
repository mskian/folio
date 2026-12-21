import { test } from "node:test";
import assert from "node:assert/strict";
import { parseOrigin } from "../build/origin.ts";
import { exactCount, shortCount } from "../src/lib/count.ts";
test("canonical origins", () => {
  assert.equal(parseOrigin(), "");
  assert.equal(
    parseOrigin("https://Notes.Example.com/"),
    "https://notes.example.com",
  );
  for (const input of [
    "http://example.com",
    "https://user:pass@example.com",
    "https://example.com/notes",
    "https://example.com?q=1",
    "https://example.com#tag",
    "https://bad..com",
    "https://-invalid.site",
    "javascript:alert(1)",
    "https://example.com:",
  ])
    assert.throws(() => parseOrigin(input));
});
test("count formatting", () => {
  for (const n of [
    -1,
    Infinity,
    NaN,
    0.5,
    null,
    undefined,
    "42",
    Number.MAX_SAFE_INTEGER + 1,
  ])
    assert.equal(shortCount(n), "0");
  assert.equal(shortCount(1200), "1.2K");
  assert.equal(shortCount(2100000), "2.1M");
  assert.equal(exactCount(2100000), "2,100,000");
});
