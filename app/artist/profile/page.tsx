import { redirect } from "next/navigation";
import { ArtistProfileForm } from "@/components/ArtistProfileForm";
import { auth } from "@/lib/auth";
import { getArtistProfileByUserId } from "@/lib/artist/service";

export const metadata = { title: "Профиль художника" };

export default async function ArtistProfilePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/artist/profile");
  if (session.user.role !== "artist" && session.user.role !== "admin") redirect("/artist/register");

  const profile = await getArtistProfileByUserId(session.user.id);
  if (!profile) redirect("/artist/register");

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Страница художника</h1>
      <p className="mt-2 text-[var(--color-am-muted)]">
        Псевдоним, биография и фото будут видны покупателям на карточках ваших работ.
      </p>
      <div className="mt-8">
        <ArtistProfileForm profile={profile} />
      </div>
    </div>
  );
}
