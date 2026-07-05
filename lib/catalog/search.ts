import type { Artwork } from "@/lib/db/schema";

export type CatalogFilters = {
  artist?: string;
  title?: string;
  priceMin?: number;
  priceMax?: number;
  widthMin?: number;
  widthMax?: number;
  heightMin?: number;
  heightMax?: number;
  color?: string;
  genre?: string;
  subject?: string;
  type?: string;
};

function includes(haystack: string | null | undefined, needle: string): boolean {
  if (!needle) return true;
  return (haystack ?? "").toLowerCase().includes(needle.toLowerCase());
}

function inRange(value: number | null | undefined, min?: number, max?: number): boolean {
  if (value == null) return min == null && max == null;
  if (min != null && value < min) return false;
  if (max != null && value > max) return false;
  return true;
}

export function filterArtworks(items: Artwork[], filters: CatalogFilters): Artwork[] {
  return items.filter((a) => {
    if (!includes(a.artist, filters.artist ?? "")) return false;
    if (filters.title && !includes(a.title, filters.title)) return false;
    if (!inRange(a.price, filters.priceMin, filters.priceMax)) return false;
    if (!inRange(a.widthCm, filters.widthMin, filters.widthMax)) return false;
    if (!inRange(a.heightCm, filters.heightMin, filters.heightMax)) return false;
    if (filters.color && a.color !== filters.color) return false;
    if (filters.genre && a.category !== filters.genre) return false;
    if (filters.subject && a.subject !== filters.subject) return false;
    if (filters.type && a.artworkType !== filters.type) return false;
    return true;
  });
}

export function parseCatalogFilters(
  params: Record<string, string | string[] | undefined>
): CatalogFilters {
  const str = (key: string) => {
    const v = params[key];
    return typeof v === "string" ? v.trim() : undefined;
  };
  const num = (key: string) => {
    const v = str(key);
    if (!v) return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  return {
    artist: str("artist"),
    title: str("title"),
    priceMin: num("priceMin"),
    priceMax: num("priceMax"),
    widthMin: num("widthMin"),
    widthMax: num("widthMax"),
    heightMin: num("heightMin"),
    heightMax: num("heightMax"),
    color: str("color"),
    genre: str("genre"),
    subject: str("subject"),
    type: str("type"),
  };
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return Object.values(filters).some((v) => v != null && v !== "");
}

export function buildCatalogQuery(filters: CatalogFilters): string {
  const q = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value != null && value !== "") q.set(key, String(value));
  }
  const s = q.toString();
  return s ? `?${s}` : "";
}

export function collectFilterOptions(items: Artwork[]) {
  const uniq = (values: (string | null | undefined)[]) =>
    [...new Set(values.filter(Boolean) as string[])].sort((a, b) => a.localeCompare(b, "ru"));

  return {
    artists: uniq(items.map((a) => a.artist)),
    colors: uniq(items.map((a) => a.color)),
    genres: uniq(items.map((a) => a.category)),
    subjects: uniq(items.map((a) => a.subject)),
    types: uniq(items.map((a) => a.artworkType)),
  };
}
