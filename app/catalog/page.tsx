import Link from "next/link";
import { ArtworkCard } from "@/components/ArtworkCard";
import { CatalogSearch } from "@/components/CatalogSearch";
import {
  buildCatalogQuery,
  collectFilterOptions,
  filterArtworks,
  parseCatalogFilters,
} from "@/lib/catalog/search";
import { db } from "@/lib/db";
import { artworks } from "@/lib/db/schema";

export const metadata = { title: "Каталог" };

type SearchParams = Record<string, string | string[] | undefined>;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const filters = parseCatalogFilters(params);
  const all = await db.select().from(artworks);
  const items = filterArtworks(all, filters);
  const options = collectFilterOptions(all);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Каталог</h1>
      <p className="mt-2 text-[var(--color-am-muted)]">
        {items.length} из {all.length} работ
      </p>

      <CatalogSearch filters={filters} options={options} />

      <div className="mt-6 flex flex-wrap gap-2">
        {options.genres.map((g) => (
          <Link
            key={g}
            href={`/catalog${buildCatalogQuery({ ...filters, genre: g })}`}
            className={`rounded-full px-4 py-1.5 text-sm ${
              filters.genre === g
                ? "bg-[var(--color-am-accent)] text-white"
                : "border border-[var(--color-am-border)] hover:border-[var(--color-am-accent)]"
            }`}
          >
            {g}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="mt-10 text-center text-[var(--color-am-muted)]">
          По заданным параметрам ничего не найдено.{" "}
          <Link href="/catalog" className="text-[var(--color-am-accent)] hover:underline">
            Сбросить фильтры
          </Link>
        </p>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((a) => (
            <ArtworkCard key={a.id} artwork={a} />
          ))}
        </div>
      )}
    </div>
  );
}
