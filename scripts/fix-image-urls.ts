import { eq } from "drizzle-orm";
import { catalogImagePath } from "../lib/artwork-image";
import { db } from "../lib/db";
import { artworks } from "../lib/db/schema";

const SEED_SLUGS = [
  "tishina-posle-dozhdya",
  "gorodskoy-ritm",
  "sad-v-poldien",
  "nochnoy-bereg",
  "krasnaya-geometriya",
  "portret-v-siney-komnate",
  "zimniy-les",
  "tsvetochek",
];

async function main() {
  let updated = 0;
  for (const slug of SEED_SLUGS) {
    const localPath = catalogImagePath(slug);
    const result = await db
      .update(artworks)
      .set({ imageUrl: localPath })
      .where(eq(artworks.slug, slug));
    if (result.rowsAffected) updated += 1;
  }

  const rows = await db.select({ slug: artworks.slug, imageUrl: artworks.imageUrl }).from(artworks);
  console.log(`Updated ${updated} seed artworks to local images.`);
  for (const row of rows) {
    console.log(`  ${row.slug} → ${row.imageUrl}`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
