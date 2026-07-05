import Link from "next/link";
import { buildCatalogQuery } from "@/lib/catalog/search";
import type { Artwork } from "@/lib/db/schema";

export function ArtworkTags({ artwork }: { artwork: Artwork }) {
  const tags = [
    { label: "Жанр", value: artwork.category, key: "genre" as const },
    { label: "Тип", value: artwork.artworkType, key: "type" as const },
    { label: "Сюжет", value: artwork.subject, key: "subject" as const },
    { label: "Цвет", value: artwork.color, key: "color" as const },
  ].filter((t) => t.value);

  if (tags.length === 0) return null;

  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {tags.map((t) => (
        <Link
          key={t.key}
          href={`/catalog${buildCatalogQuery({ [t.key]: t.value! })}`}
          className="rounded-full border border-[var(--color-am-border)] px-3 py-1 text-xs hover:border-[var(--color-am-accent)] hover:text-[var(--color-am-accent)]"
          title={t.label}
        >
          {t.value}
        </Link>
      ))}
    </div>
  );
}
