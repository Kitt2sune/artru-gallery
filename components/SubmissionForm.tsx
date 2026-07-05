"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ARTWORK_TYPES, COLORS, GENRES, SUBJECTS } from "@/lib/catalog/taxonomy";
const PHOTO_SLOTS = [
  { kind: "front", label: "Лицевая сторона", fileField: "photoFront" },
  { kind: "back", label: "Оборот", fileField: "photoBack" },
  { kind: "edge_left", label: "Торец левый", fileField: "photoEdgeL" },
  { kind: "edge_right", label: "Торец правый", fileField: "photoEdgeR" },
  { kind: "signature", label: "Подпись / деталь", fileField: "photoSign" },
  { kind: "uv", label: "УФ-осмотр", fileField: "photoUv" },
];

export function SubmissionForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(submitNow: boolean) {
    setLoading(true);
    setError("");
    const form = document.getElementById("submission-form") as HTMLFormElement;
    const fd = new FormData(form);
    fd.set("submit", String(submitNow));
    fd.set(
      "photosMeta",
      JSON.stringify(
        PHOTO_SLOTS.map((s) => ({
          label: s.label,
          kind: s.kind,
          fileField: s.fileField,
        }))
      )
    );
    fd.set(
      "provenance",
      JSON.stringify([
        {
          date: fd.get("provDate") as string,
          event: fd.get("provEvent") as string,
          place: fd.get("provPlace") as string,
        },
      ])
    );
    fd.set(
      "condition",
      JSON.stringify({
        overall: fd.get("condOverall"),
        surface: fd.get("condSurface"),
        reverse: fd.get("condReverse"),
        frame: fd.get("condFrame"),
        uv: fd.get("condUv"),
      })
    );
    fd.set("frameIncluded", fd.get("frameIncluded") ? "true" : "false");

    const res = await fetch("/api/artist/submissions", { method: "POST", body: fd });
    setLoading(false);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Ошибка сохранения");
      return;
    }
    router.push("/artist/submissions");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {error && <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <form id="submission-form" className="space-y-8" onSubmit={(e) => e.preventDefault()}>
        <section className="rounded-lg border bg-white p-6">
          <h2 className="font-semibold">О работе</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="block text-sm sm:col-span-2">
              Название *
              <input name="title" required className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Год *
              <input name="year" type="number" required defaultValue={2025} className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Жанр *
              <select name="category" required className="mt-1 w-full rounded border px-3 py-2">
                {GENRES.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Тип *
              <select name="artworkType" required className="mt-1 w-full rounded border px-3 py-2">
                {ARTWORK_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Сюжет *
              <select name="subject" required className="mt-1 w-full rounded border px-3 py-2">
                {SUBJECTS.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Основной цвет *
              <select name="color" required className="mt-1 w-full rounded border px-3 py-2">
                {COLORS.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              Техника *
              <input name="medium" required placeholder="Масло, холст" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Желаемая цена (₽) *
              <input name="price" type="number" required min={1000} className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm sm:col-span-2">
              Описание
              <textarea name="description" rows={3} className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm sm:col-span-2">
              Главное фото (лицевая сторона) *
              <input name="mainImage" type="file" accept="image/*" required className="mt-1 w-full text-sm" />
            </label>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-6">
          <h2 className="font-semibold">Параметры холста</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-sm">
              Ширина (см) *
              <input name="widthCm" type="number" required className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Высота (см) *
              <input name="heightCm" type="number" required className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Глубина (см)
              <input name="depthCm" type="number" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm sm:col-span-2">
              Основа *
              <input name="canvasType" required placeholder="Холст лён, галерейный натяж" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm">
              Подрамник
              <input name="stretcherType" placeholder="Галерейный 4 см" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="flex items-center gap-2 text-sm sm:col-span-3">
              <input name="frameIncluded" type="checkbox" />
              Рама входит в комплект
            </label>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-6">
          <h2 className="font-semibold">Провенанс</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <label className="block text-sm">
              Дата *
              <input name="provDate" required placeholder="2025-04" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm sm:col-span-2">
              Событие *
              <input name="provEvent" required placeholder="Создание работы" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
            <label className="block text-sm sm:col-span-3">
              Место *
              <input name="provPlace" required placeholder="Мастерская, Москва" className="mt-1 w-full rounded border px-3 py-2" />
            </label>
          </div>
        </section>

        <section className="rounded-lg border bg-white p-6">
          <h2 className="font-semibold">Состояние</h2>
          <div className="mt-4 grid gap-4">
            {[
              ["condOverall", "Общая оценка *", "Отличное"],
              ["condSurface", "Поверхность *", "Без дефектов"],
              ["condReverse", "Оборот *", "Холст натянут равномерно"],
              ["condFrame", "Подрамник / рама *", "Галерейный подрамник"],
              ["condUv", "УФ-осмотр *", "Ретушь не обнаружена"],
            ].map(([name, label, ph]) => (
              <label key={name} className="block text-sm">
                {label}
                <input name={name} required placeholder={ph} className="mt-1 w-full rounded border px-3 py-2" />
              </label>
            ))}
          </div>
        </section>

        <section className="rounded-lg border bg-white p-6">
          <h2 className="font-semibold">Фотофиксация *</h2>
          <p className="mt-1 text-sm text-[var(--color-am-muted)]">
            Загрузите снимки лицевой стороны, оборота, торцов и деталей — они войдут в PDF-отчёт для покупателя.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {PHOTO_SLOTS.map((s) => (
              <label key={s.kind} className="block text-sm">
                {s.label} *
                <input name={s.fileField} type="file" accept="image/*" required className="mt-1 w-full text-sm" />
              </label>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={() => submit(false)}
            className="rounded border px-6 py-3 text-sm font-semibold disabled:opacity-50"
          >
            Сохранить черновик
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => submit(true)}
            className="rounded bg-[var(--color-am-accent)] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Отправка…" : "Отправить на рассмотрение"}
          </button>
        </div>
      </form>
    </div>
  );
}
