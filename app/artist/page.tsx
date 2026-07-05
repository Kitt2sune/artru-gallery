import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { getArtistProfileByUserId } from "@/lib/artist/service";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";

export const metadata = { title: "Кабинет художника" };

const statusLabel: Record<string, string> = {
  draft: "Черновик",
  pending: "На рассмотрении",
  approved: "Одобрено",
  rejected: "Отклонено",
};

export default async function ArtistDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/artist");
  if (session.user.role !== "artist" && session.user.role !== "admin") {
    redirect("/artist/register");
  }

  const profile = await getArtistProfileByUserId(session.user.id);
  if (!profile) redirect("/artist/register");

  const items = await db
    .select()
    .from(submissions)
    .where(eq(submissions.artistProfileId, profile.id));

  const pending = items.filter((i) => i.status === "pending").length;
  const approved = items.filter((i) => i.status === "approved").length;

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-wide text-[var(--color-am-gold)]">Кабинет художника</p>
          <h1 className="text-3xl font-semibold">{profile.pseudonym}</h1>
        </div>
        <Link
          href="/artist/submissions/new"
          className="rounded bg-[var(--color-am-accent)] px-5 py-2.5 text-sm font-semibold text-white"
        >
          + Подать работу
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border bg-white p-4">
          <p className="text-2xl font-semibold">{items.length}</p>
          <p className="text-sm text-[var(--color-am-muted)]">Всего заявок</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-2xl font-semibold">{pending}</p>
          <p className="text-sm text-[var(--color-am-muted)]">На рассмотрении</p>
        </div>
        <div className="rounded-lg border bg-white p-4">
          <p className="text-2xl font-semibold">{approved}</p>
          <p className="text-sm text-[var(--color-am-muted)]">В каталоге</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link href="/artist/profile" className="text-[var(--color-am-accent)] hover:underline">
          Редактировать профиль →
        </Link>
        <Link href="/artist/submissions" className="text-[var(--color-am-accent)] hover:underline">
          Мои заявки →
        </Link>
      </div>

      {items.length > 0 && (
        <ul className="mt-8 divide-y rounded-lg border bg-white">
          {items.slice(0, 5).map((s) => (
            <li key={s.id} className="flex items-center justify-between px-4 py-3 text-sm">
              <span className="font-medium">{s.title}</span>
              <span className="text-[var(--color-am-muted)]">{statusLabel[s.status] ?? s.status}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
