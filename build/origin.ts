export function parseOrigin(value?: string) {
  const raw = value?.trim();
  if (!raw) return "";
  const invalid = () => {
    throw new Error(
      "SITE_URL must be an HTTPS origin without credentials, path, query or fragment.",
    );
  };
  if (!/^https:\/\/[^\s/?#@\\%]+\/?$/i.test(raw)) return invalid();
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return invalid();
  }
  if (
    !parsed.hostname ||
    parsed.hostname.length > 253 ||
    (!parsed.hostname.startsWith("[") &&
      parsed.hostname
        .split(".")
        .some(
          (label) => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label),
        )) ||
    /:\/?$/.test(raw) ||
    parsed.hostname.endsWith(".") ||
    parsed.hostname.includes("..") ||
    parsed.username ||
    parsed.password
  )
    return invalid();
  return parsed.origin;
}
