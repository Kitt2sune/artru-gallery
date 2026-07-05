export const ARTWORK_IMAGE_PLACEHOLDER = "/images/placeholder-artwork.svg";

/** Локальный путь к изображению каталога по slug (без внешних CDN). */
export function catalogImagePath(slug: string): string {
  return `/images/catalog/${slug}.svg`;
}

/** Нормализует URL для next/image: относительные пути, uploads с полным origin. */
export function resolveArtworkImageSrc(url: string | null | undefined): string {
  const trimmed = url?.trim();
  if (!trimmed) return ARTWORK_IMAGE_PLACEHOLDER;

  if (trimmed.startsWith("/")) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (parsed.pathname.startsWith("/uploads/") || parsed.pathname.startsWith("/images/")) {
      return parsed.pathname;
    }
  } catch {
    return ARTWORK_IMAGE_PLACEHOLDER;
  }

  return trimmed;
}
