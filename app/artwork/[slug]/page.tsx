import Link from "next/link";
import { ArtworkImage } from "@/components/ArtworkImage";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { AddToCartButton } from "@/components/AddToCartButton";
import { ArtworkTags } from "@/components/ArtworkTags";
import { DownloadReportButton, ReportNote } from "@/components/DownloadReportButton";
import { FavoriteButton } from "@/components/FavoriteButton";
import { getReportByArtworkId } from "@/lib/artist/service";
import { getArtworkBySlugParam } from "@/lib/artwork-slug";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { favorites } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await params;
  const artwork = await getArtworkBySlugParam(rawSlug);
  return { title: artwork?.title ?? "Работа" };
}

export default async function ArtworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug: rawSlug } = await params;
  const artwork = await getArtworkBySlugParam(rawSlug);
  if (!artwork) notFound();
  const session = await auth();
  let isFavorite = false;
  if (session?.user?.id) {
    const [fav] = await db
      .select()
      .from(favorites)
      .where(
        and(eq(favorites.userId, session.user.id), eq(favorites.artworkId, artwork.id))
      )
      .limit(1);
    isFavorite = !!fav;
  }

  const report = await getReportByArtworkId(artwork.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="text-sm text-[var(--color-am-muted)]">
        <Link href="/" className="hover:text-[var(--color-am-accent)]">
          Главная
        </Link>
        <span className="mx-2">/</span>
        <Link href="/catalog" className="hover:text-[var(--color-am-accent)]">
          Каталог
        </Link>
        <span className="mx-2">/</span>
        <span>{artwork.title}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-[4/5] overflow-hidden rounded-lg border border-[var(--color-am-border)] bg-white">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            className="object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
          />
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-am-gold)]">
            {artwork.category}
          </p>
          <h1 className="mt-2 text-3xl font-semibold">{artwork.title}</h1>
          <p className="mt-1 text-lg text-[var(--color-am-muted)]">{artwork.artist}</p>
          <p className="mt-4 text-sm text-[var(--color-am-muted)]">
            {artwork.medium} · {artwork.dimensions} · {artwork.year}
          </p>
          <ArtworkTags artwork={artwork} />
          <p className="mt-6 text-3xl font-semibold text-[var(--color-am-accent)]">
            {formatPrice(artwork.price)}
          </p>

          <dl className="mt-6 space-y-2 border-t border-[var(--color-am-border)] pt-6 text-sm">
            <div className="flex justify-between">
              <dt className="text-[var(--color-am-muted)]">Инвентарь</dt>
              <dd className="font-medium">{artwork.inventory}</dd>
            </div>
            {artwork.certificate && (
              <div className="flex justify-between">
                <dt className="text-[var(--color-am-muted)]">Сертификат</dt>
                <dd className="font-medium">{artwork.certificate}</dd>
              </div>
            )}
          </dl>

          {artwork.description && (
            <p className="mt-6 text-[var(--color-am-muted)]">{artwork.description}</p>
          )}

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <AddToCartButton artworkId={artwork.id} />
            <FavoriteButton artworkId={artwork.id} initialActive={isFavorite} />
          </div>

          {report && (
            <div className="mt-6 space-y-2 border-t border-[var(--color-am-border)] pt-6">
              <DownloadReportButton slug={artwork.slug} title={artwork.title} />
              <ReportNote />
            </div>
          )}

          <Link
            href={`/designer?artwork=${encodeURIComponent(artwork.slug)}`}
            className="mt-4 inline-flex text-sm font-medium text-[var(--color-am-accent)] hover:underline"
          >
            Примерить в своём интерьере →
          </Link>
        </div>
      </div>
    </div>
  );
}
