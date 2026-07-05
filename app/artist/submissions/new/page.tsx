import Link from "next/link";
import { redirect } from "next/navigation";
import { SubmissionForm } from "@/components/SubmissionForm";
import { auth } from "@/lib/auth";
import { getArtistProfileByUserId } from "@/lib/artist/service";

export const metadata = { title: "Подать работу" };

export default async function NewSubmissionPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/artist/submissions/new");
  if (session.user.role !== "artist" && session.user.role !== "admin") redirect("/artist/register");

  const profile = await getArtistProfileByUserId(session.user.id);
  if (!profile) redirect("/artist/register");
  if (!profile.bio || profile.bio.length < 20) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-[var(--color-am-muted)]">Сначала заполните биографию в профиле художника.</p>
        <Link href="/artist/profile" className="mt-4 inline-block text-[var(--color-am-accent)] hover:underline">
          Перейти в профиль →
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Подать работу на рассмотрение</h1>
      <p className="mt-2 text-[var(--color-am-muted)]">
        Заполните отчёт о происхождении, состоянии и загрузите фото с разных сторон. После одобрения
        покупатели смогут скачать PDF-отчёт на карточке товара.
      </p>
      <div className="mt-8">
        <SubmissionForm />
      </div>
    </div>
  );
}
