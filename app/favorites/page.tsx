import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArtworkCard } from "@/components/ArtworkCard";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, favorites } from "@/lib/db/schema";

export const metadata = { title: "Избранное" };

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/favorites");

  const rows = await db
    .select({ artwork: artworks })
    .from(favorites)
    .innerJoin(artworks, eq(favorites.artworkId, artworks.id))
    .where(eq(favorites.userId, session.user.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Избранное</h1>
      {rows.length === 0 ? (
        <p className="mt-8 text-[var(--color-am-muted)]">Пока нет сохранённых работ.</p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {rows.map((r) => (
            <ArtworkCard key={r.artwork.id} artwork={r.artwork} />
          ))}
        </div>
      )}
    </div>
  );
}
