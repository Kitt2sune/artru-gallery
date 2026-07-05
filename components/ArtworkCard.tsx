import Link from "next/link";
import { ArtworkImage } from "@/components/ArtworkImage";
import type { Artwork } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";

export function ArtworkCard({ artwork }: { artwork: Artwork }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-[var(--color-am-border)] bg-white transition-shadow hover:shadow-lg">
          <Link href={`/artwork/${encodeURIComponent(artwork.slug)}`} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-[var(--color-am-bg)]">
          <ArtworkImage
            src={artwork.imageUrl}
            alt={artwork.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, 25vw"
          />
        </div>
        <div className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-am-muted)]">
            {artwork.category}
          </p>
          <h3 className="mt-1 font-semibold leading-snug group-hover:text-[var(--color-am-accent)]">
            {artwork.title}
          </h3>
          <p className="text-sm text-[var(--color-am-muted)]">{artwork.artist}</p>
          <p className="mt-2 text-lg font-semibold text-[var(--color-am-accent)]">
            {formatPrice(artwork.price)}
          </p>
        </div>
      </Link>
    </article>
  );
}
