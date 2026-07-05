import fs from "fs";
import path from "path";
import { db } from "@/lib/db";
import { artworks } from "@/lib/db/schema";

function parseAspect(dimensions: string): number {
  const nums = dimensions.match(/\d+/g)?.map(Number) ?? [];
  if (nums.length >= 2 && nums[1] > 0) return nums[0] / nums[1];
  return 1.333;
}

function hueFromSlug(slug: string): number {
  let hash = 0;
  for (const ch of slug) hash = (hash * 31 + ch.charCodeAt(0)) % 360;
  return hash;
}

export async function syncFittingCatalog() {
  const base = process.env.GALLERY_API_URL ?? process.env.NEXTAUTH_URL ?? "http://127.0.0.1:3000";
  const items = await db.select().from(artworks);
  const catalog = items.map((a) => ({
    id: a.slug,
    title: a.title,
    artist: a.artist,
    hue: hueFromSlug(a.slug),
    aspect: parseAspect(a.dimensions),
    imageUrl: a.imageUrl.startsWith("http") ? a.imageUrl : `${base.replace(/\/$/, "")}${a.imageUrl}`,
  }));

  const out = path.join(process.cwd(), "backend", "data", "artworks.json");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(catalog, null, 2), "utf-8");
  return catalog.length;
}
