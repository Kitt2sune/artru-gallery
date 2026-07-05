import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { artworks, type Artwork } from "@/lib/db/schema";

const TRANSLIT: Record<string, string> = {
  а: "a",
  б: "b",
  в: "v",
  г: "g",
  д: "d",
  е: "e",
  ё: "yo",
  ж: "zh",
  з: "z",
  и: "i",
  й: "y",
  к: "k",
  л: "l",
  м: "m",
  н: "n",
  о: "o",
  п: "p",
  р: "r",
  с: "s",
  т: "t",
  у: "u",
  ф: "f",
  х: "kh",
  ц: "ts",
  ч: "ch",
  ш: "sh",
  щ: "sch",
  ъ: "",
  ы: "y",
  ь: "",
  э: "e",
  ю: "yu",
  я: "ya",
};

function transliterate(text: string): string {
  return [...text.toLowerCase()]
    .map((char) => TRANSLIT[char] ?? char)
    .join("");
}

/** URL-safe slug: only latin letters, digits and hyphens. */
export function slugify(text: string): string {
  return (
    transliterate(text)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "artwork"
  );
}

/** Next.js page routes may receive slug still percent-encoded. */
export function normalizeSlugParam(raw: string): string {
  let slug = raw;
  for (let i = 0; i < 2 && slug.includes("%"); i += 1) {
    try {
      slug = decodeURIComponent(slug);
    } catch {
      break;
    }
  }
  return slug;
}

export function slugCandidates(raw: string): string[] {
  const normalized = normalizeSlugParam(raw);
  return normalized === raw ? [raw] : [normalized, raw];
}

export async function getArtworkBySlugParam(raw: string): Promise<Artwork | null> {
  for (const slug of slugCandidates(raw)) {
    const [artwork] = await db.select().from(artworks).where(eq(artworks.slug, slug)).limit(1);
    if (artwork) return artwork;
  }
  return null;
}
