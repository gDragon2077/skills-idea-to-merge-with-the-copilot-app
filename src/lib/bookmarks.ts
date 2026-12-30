export type Bookmark = {
  url: string;
  slug: string;
};

export const BOOKMARK_SEPARATOR = ' :: ';

export function normalizeUrl(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new TypeError('URL is empty');

  const url = new URL(/^[a-z][a-z\d+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new TypeError('Unsupported URL protocol');
  }

  return url.pathname === '/' && !url.search && !url.hash ? url.href.slice(0, -1) : url.href;
}

export function loadBookmarks(raw: string | null): Bookmark[] {
  if (!raw) return [];

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(value)) return [];

  return value.flatMap((item: unknown) => {
    if (typeof item !== 'object' || item === null || !('url' in item) || !('slug' in item)
      || typeof item.url !== 'string' || typeof item.slug !== 'string'
      || !/^mona-[a-zA-Z0-9]+$/.test(item.slug)) return [];
    try {
      const url = normalizeUrl(item.url);
      return [{ url, slug: item.slug }];
    } catch {
      return [];
    }
  });
}

export function formatBookmark(bookmark: Bookmark): string {
  return `${bookmark.url}${BOOKMARK_SEPARATOR}${bookmark.slug}`;
}
