import { size, pageCount } from "../lib/pagination";
import { validateCards, type Card } from "./validate";
import loaders from "virtual:folio-pages";

export const homeDescription =
  "Browse practical notes, command-line examples and step-by-step guides on Linux, Docker and development tools, organized by topic and date.";
type Topic = { key: string; label: string; count: number; offset: number };
declare const __SUMMARY__: { count: number; topics: Topic[]; first: Card[] };
const summary = __SUMMARY__;
export const total = summary.count;
export const groups = new Map(
  summary.topics.map((topic) => [topic.key, topic]),
);
export const topics = [...groups.keys()].sort();
export const validTag = (v: unknown) =>
  typeof v === "string" && groups.has(v.toLowerCase())
    ? v.toLowerCase()
    : undefined;

export async function loadListing(raw: string, tag?: string) {
  const topic = tag ? groups.get(tag) : undefined;
  const count = topic?.count ?? total;
  const pages = pageCount(count);
  const page = Number(raw);
  if (
    (tag && !topic) ||
    !/^[1-9]\d*$/.test(raw) ||
    !Number.isSafeInteger(page) ||
    page > pages
  )
    return { pages, listing: null };
  const index = (topic?.offset ?? 0) + page - 1;
  const expected = Math.min(size, count - (page - 1) * size);
  const load = loaders[index];
  if (index !== 0 && !load) throw Error("Missing listing module");
  const data = load ? (await load()).default : summary.first;
  const cards = validateCards(data, expected, tag);
  if (cards.some((n) => !groups.has(n.tag.toLowerCase())))
    throw Error("Unknown listing topic");
  return { pages, listing: { page, tag, count, cards } };
}
export type ListingData = Awaited<ReturnType<typeof loadListing>>;

export const topicId = (key: string) =>
  /^[a-z0-9][a-z0-9-]*$/.test(key)
    ? key
    : "~" + Array.from(key, (c) => c.codePointAt(0)!.toString(16)).join("-");
export const topicKeys = new Map(topics.map((key) => [topicId(key), key]));
export function listMeta(page: number, tag?: string) {
  const label = tag && groups.get(tag)?.label;
  return {
    path: tag
      ? "/topic/" + topicId(tag) + "/" + page
      : page === 1
        ? "/"
        : "/page/" + page,
    title: label
      ? `${label} notes · Page ${page} · Folio`
      : page === 1
        ? "Folio · Notes"
        : `Page ${page} · Folio`,
    description: label
      ? `Browse ${label} notes in Folio. Page ${page}.`
      : page === 1
        ? homeDescription
        : `Browse older Folio notes by topic and date. Page ${page}.`,
  };
}

export function listLink(page: number, tag?: string) {
  if (tag)
    return {
      to: "/topic/$topic/$number/" as const,
      params: { topic: topicId(tag), number: String(page) },
    };
  if (page === 1) return { to: "/" as const, search: {} };
  return {
    to: "/page/$number/" as const,
    params: { number: String(page) },
    search: {},
  };
}
