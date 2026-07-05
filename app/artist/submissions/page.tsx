import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getArtistProfileByUserId } from "@/lib/artist/service";
import { db } from "@/lib/db";
import { artworks, submissions } from "@/lib/db/schema";

export const metadata = { title: "Мои заявки" };

const statusLabel: Record<string, string> = {
  draft: "Черновик",
  pending: "На рассмотрении",
  approved: "Одобрено",
  rejected: "Отклонено",
};

export default async function ArtistSubmissionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/artist/submissions");

  const profile = await getArtistProfileByUserId(session.user.id);
  if (!profile) redirect("/artist/register");

  const items = await db
    .select()
    .from(submissions)
    .where(eq(submissions.artistProfileId, profile.id));

  const slugs = new Map<string, string>();
  for (const item of items) {
    if (item.artworkId) {
      const [art] = await db
        .select({ slug: artworks.slug })
        .from(artworks)
        .where(eq(artworks.id, item.artworkId))
        .limit(1);
      if (art) slugs.set(item.id, art.slug);
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold">Мои заявки</h1>
        <Link href="/artist/submissions/new" className="text-sm text-[var(--color-am-accent)] hover:underline">
          + Новая
        </Link>
      </div>
      <ul className="mt-8 divide-y rounded-lg border bg-white">
        {items.length === 0 ? (
          <li className="p-6 text-sm text-[var(--color-am-muted)]">Заявок пока нет.</li>
        ) : (
          items.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-sm text-[var(--color-am-muted)]">
                  {statusLabel[s.status] ?? s.status}
                  {s.reviewNote ? ` · ${s.reviewNote}` : ""}
                </p>
              </div>
              {slugs.get(s.id) && (
                <Link
                  href={`/artwork/${encodeURIComponent(slugs.get(s.id)!)}`}
                  className="text-sm text-[var(--color-am-accent)]"
                >
                  В каталоге →
                </Link>
              )}
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
