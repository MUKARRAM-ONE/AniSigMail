const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:(?!\d)/i;
const UNSAFE_CHARACTERS = /[\s\u0000-\u001f\u007f<>"\\]/;
const DRIVE_ID = /^[A-Za-z0-9_-]{20,}$/;

export type ImageLink = { url: string; source: "drive" | "web" };

/** Returns a safe http(s) address, or null when the value cannot be used as a link. */
export function normalizeWebUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed || UNSAFE_CHARACTERS.test(trimmed)) return null;
  const candidate = HAS_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
  if (!URL.canParse(candidate)) return null;

  const url = new URL(candidate);
  const isWeb = url.protocol === "https:" || url.protocol === "http:";
  if (!isWeb || url.username || url.password || !url.hostname.includes(".")) return null;
  return url.href;
}

function driveFileId(url: URL): string | null {
  const fromPath = url.pathname.match(/^\/file\/(?:u\/\d+\/)?d\/([^/]+)/)?.[1];
  const id = fromPath ?? url.searchParams.get("id");
  return id && DRIVE_ID.test(id) ? id : null;
}

/** Turns a Drive share link, which opens a web page, into a link to the image itself. */
export function resolveImageLink(value: string): ImageLink | null {
  const normalized = normalizeWebUrl(value);
  if (!normalized) return null;

  const url = new URL(normalized);
  if (url.hostname !== "drive.google.com") return { url: normalized, source: "web" };

  const id = driveFileId(url);
  return id ? { url: `https://lh3.googleusercontent.com/d/${id}`, source: "drive" } : null;
}
