"use client";

import { useRouter } from "next/navigation";
import {
  ARTWORK_TYPES,
  COLORS,
  GENRES,
  SUBJECTS,
} from "@/lib/catalog/taxonomy";
import type { CatalogFilters } from "@/lib/catalog/search";
import { buildCatalogQuery, hasActiveFilters } from "@/lib/catalog/search";

type Options = {
  artists: string[];
  colors: string[];
  genres: string[];
  subjects: string[];
  types: string[];
};

function filtersFormKey(filters: CatalogFilters) {
  return buildCatalogQuery(filters) || "_empty_";
}

export function CatalogSearch({
  filters,
  options,
}: {
  filters: CatalogFilters;
  options: Options;
}) {
  const router = useRouter();
  const active = hasActiveFilters(filters);
  const formKey = filtersFormKey(filters);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const next: CatalogFilters = {};
    for (const key of [
      "artist",
      "title",
      "priceMin",
      "priceMax",
      "widthMin",
      "widthMax",
      "heightMin",
      "heightMax",
      "color",
      "genre",
      "subject",
      "type",
    ] as const) {
      const v = String(fd.get(key) ?? "").trim();
      if (v) (next as Record<string, string>)[key] = v;
    }
    router.push(`/catalog${buildCatalogQuery(next)}`);
  }

  function onReset() {
    router.push("/catalog");
  }

  return (
    <form
      key={formKey}
      onSubmit={onSubmit}
      className="mt-6 rounded-lg border border-[var(--color-am-border)] bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--color-am-muted)]">
          Поиск по параметрам
        </h2>
        {active && (
          <button
            type="button"
            onClick={onReset}
            className="text-sm text-[var(--color-am-accent)] hover:underline"
          >
            Сбросить фильтры
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Художник
          <input
            name="artist"
            list="catalog-artists"
            defaultValue={filters.artist ?? ""}
            placeholder="Имя или псевдоним"
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
          <datalist id="catalog-artists">
            {options.artists.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Название
          <input
            name="title"
            defaultValue={filters.title ?? ""}
            placeholder="Часть названия"
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Жанр
          <select
            name="genre"
            defaultValue={filters.genre ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          >
            <option value="">Любой</option>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Тип
          <select
            name="type"
            defaultValue={filters.type ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          >
            <option value="">Любой</option>
            {ARTWORK_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Сюжет
          <select
            name="subject"
            defaultValue={filters.subject ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          >
            <option value="">Любой</option>
            {SUBJECTS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Цвет
          <select
            name="color"
            defaultValue={filters.color ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          >
            <option value="">Любой</option>
            {COLORS.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Цена от (₽)
          <input
            name="priceMin"
            type="number"
            min={0}
            step={1000}
            defaultValue={filters.priceMin ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Цена до (₽)
          <input
            name="priceMax"
            type="number"
            min={0}
            step={1000}
            defaultValue={filters.priceMax ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Ширина от (см)
          <input
            name="widthMin"
            type="number"
            min={0}
            defaultValue={filters.widthMin ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Ширина до (см)
          <input
            name="widthMax"
            type="number"
            min={0}
            defaultValue={filters.widthMax ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Высота от (см)
          <input
            name="heightMin"
            type="number"
            min={0}
            defaultValue={filters.heightMin ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>

        <label className="block text-xs font-medium text-[var(--color-am-muted)]">
          Высота до (см)
          <input
            name="heightMax"
            type="number"
            min={0}
            defaultValue={filters.heightMax ?? ""}
            className="mt-1 w-full rounded border border-[var(--color-am-border)] px-3 py-2 text-sm"
          />
        </label>
      </div>

      <button
        type="submit"
        className="mt-4 rounded-md bg-[var(--color-am-accent)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-am-accent-hover)]"
      >
        Найти
      </button>
    </form>
  );
}
