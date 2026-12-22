export function noteHref(value: unknown) {
  if (typeof value !== "string" || /[\u0000-\u001f\u007f\\]/.test(value))
    return;
  const href = value.trim();
  if (
    !href ||
    /%(?![\da-f]{2})/i.test(href) ||
    /^https?:(?!\/\/[^/])/i.test(href)
  )
    return;
  try {
    const url = new URL(href, "https://folio.invalid/");
    if (url.username || url.password) return;
    if (url.protocol === "https:" || url.protocol === "http:") return href;
    if (
      ["mailto:", "tel:"].includes(url.protocol) &&
      url.pathname &&
      !/%0[ad]/i.test(href)
    )
      return href;
  } catch {
    return;
  }
}
