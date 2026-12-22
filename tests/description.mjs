import assert from "node:assert/strict";
import { test } from "node:test";
import { noteDescription } from "../build/description.ts";

test("list markers and code fences stay out of descriptions", () => {
  const body =
    "- Install Zepp's Zeus CLI\n\n ```sh\nzeus login\n ```\n\n - Authenticate Zeus CLI.";
  assert.equal(
    noteDescription(null, body, "Title"),
    "Install Zepp's Zeus CLI. Authenticate Zeus CLI.",
  );
  assert.equal(
    noteDescription("1. Read\n* Test\n+ Publish", "", ""),
    "Read. Test. Publish.",
  );
});

test("the 160-word boundary preserves complete words and punctuation", () => {
  const prefix = "word ".repeat(159);
  for (const last of ["finish", "finish.", "finish,", "finish?"]) {
    const result = noteDescription(prefix + last + " extra", "", "");
    assert.equal(result, prefix + (last.endsWith("?") ? "finish?" : "finish."));
  }
  assert.equal(noteDescription(null, prefix + "தமிழ்", ""), prefix + "தமிழ்.");
});

test("custom descriptions, empty values and title fallback", () => {
  for (const text of ["Done.", "Ready?", "Go!", "Finished.”", "முடிந்தது."])
    assert.equal(noteDescription(text, "Body", "Title"), text);
  assert.equal(noteDescription("  -  Use   --help  ", "", ""), "Use --help.");
  assert.equal(
    noteDescription(" ", "- Test [Folio](/)\n  today", "Title"),
    "Test Folio today.",
  );
  assert.equal(
    noteDescription(42, "~~~js\nfoo()\n~~~", "Code only"),
    "Code only.",
  );
  assert.equal(noteDescription(null, "-5 degrees", ""), "-5 degrees.");
});
