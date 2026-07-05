import { eq } from "drizzle-orm";
import { slugify } from "../lib/artwork-slug";
import { db } from "../lib/db";
import { artworks } from "../lib/db/schema";

async function main() {
  const rows = await db.select().from(artworks);
  for (const row of rows) {
    if (/^[a-z0-9-]+$/.test(row.slug)) continue;
    const base = slugify(`${row.title}-${row.artist}`);
    const slug = `${base}-${row.id.slice(0, 8)}`;
    await db.update(artworks).set({ slug }).where(eq(artworks.id, row.id));
    console.log("updated", row.title, "->", slug);
  }
}

main().catch(console.error);
