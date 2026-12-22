import { homeDescription } from "../data/notes";
import { useLayoutEffect } from "react";
declare const __ORIGIN__: string;
export function useMeta(
  title: string,
  description = homeDescription,
  path?: string,
) {
  useLayoutEffect(() => {
    document.title = title;
    const head = document.head;
    head
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", description);
    const old = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    const robots = head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!path) {
      old?.remove();
      const meta = robots ?? document.createElement("meta");
      meta.name = "robots";
      meta.content = "noindex";
      if (!robots) head.append(meta);
      return;
    }
    robots?.remove();
    const origin = __ORIGIN__ || location.origin;
    if (!/^https?:\/\//.test(origin)) {
      old?.remove();
      return;
    }
    const url = new URL(
      import.meta.env.BASE_URL + path.slice(1).replace(/([^/])$/, "$1/"),
      origin,
    );
    if (url.origin !== origin) {
      old?.remove();
      return;
    }
    const link = old ?? document.createElement("link");
    link.rel = "canonical";
    link.href = url.href;
    if (!old) head.append(link);
  }, [title, description, path]);
}
