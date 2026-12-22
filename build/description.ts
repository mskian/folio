const wordLimit = 160;
const marker = /^(?:[-+*•–—]|\d+[.)])(?:\s+|$)/u;

function finish(value: string) {
  const text = value.trim().replace(/[,;:،，、]+$/u, "");
  if (!text || /[.!?…。！？؟।]["'”’»)}\]]*$/u.test(text)) return text;
  return text + ".";
}

function summarize(value: string) {
  const sentences: string[] = [];
  let paragraph: string[] = [];

  function flush() {
    const sentence = finish(paragraph.join(" "));
    if (sentence) sentences.push(sentence);
    paragraph = [];
  }

  for (const raw of value.split(/\r\n?|\n/u)) {
    const line = raw.trim().replace(/^(?:>\s*)+/u, "");
    if (!line || marker.test(line)) flush();
    const text = line
      .replace(marker, "")
      .replace(/^\[[ xX]\]\s+/, "")
      .trim();
    if (text) paragraph.push(text);
  }
  flush();

  const words = sentences.join(" ").split(/\s+/u, wordLimit);
  return finish(words.join(" "));
}

export function noteDescription(
  description: unknown,
  body: string,
  title: string,
) {
  if (typeof description === "string") {
    const custom = summarize(description);
    if (custom) return custom;
  }

  const prose = body
    .replace(/^[ \t]*`{3,}[^\n]*\n[\s\S]*?^[ \t]*`{3,}[ \t]*$/gm, "\n")
    .replace(/^[ \t]*~{3,}[^\n]*\n[\s\S]*?^[ \t]*~{3,}[ \t]*$/gm, "\n")
    .replace(
      /^[ \t]*(?:import |export |#{1,6}\s|(?:-{3,}|\*{3,}|_{3,})\s*$).*/gm,
      "",
    )
    .replace(/<[^>]*>|\{[^}]*\}/g, " ")
    .replace(/!?\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|__|`|~~/g, "")
    .replace(/(?<![\p{L}\p{N}])([*_])([^*_\n]+)\1(?![\p{L}\p{N}])/gu, "$2");

  return summarize(prose) || summarize(title) || "Folio.";
}
