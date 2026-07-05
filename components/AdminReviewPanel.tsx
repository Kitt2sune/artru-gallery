"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AdminReviewPanel({
  items,
}: {
  items: Array<{ id: string; title: string; status: string }>;
}) {
  const router = useRouter();
  const [note, setNote] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string; href?: string } | null>(
    null
  );

  async function review(id: string, action: "approve" | "reject") {
    setLoading(id);
    setMessage(null);
    const res = await fetch(`/api/artist/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, note: note[id] }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(null);

    if (!res.ok) {
      setMessage({ type: "err", text: (data as { error?: string }).error ?? "Ошибка модерации" });
      return;
    }

    if (action === "approve" && (data as { slug?: string }).slug) {
      const slug = (data as { slug: string }).slug;
      setMessage({
        type: "ok",
        text: "Работа одобрена и добавлена в каталог.",
        href: `/artwork/${encodeURIComponent(slug)}`,
      });
    } else {
      setMessage({ type: "ok", text: action === "approve" ? "Работа одобрена." : "Заявка отклонена." });
    }

    router.refresh();
  }

  if (items.length === 0) {
    return <p className="text-sm text-[var(--color-am-muted)]">Нет заявок на модерации.</p>;
  }

  return (
    <div className="space-y-4">
      {message && (
        <p
          className={`rounded p-3 text-sm ${message.type === "ok" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}
        >
          {message.text}{" "}
          {message.href && (
            <Link href={message.href} className="font-semibold underline">
              Открыть карточку →
            </Link>
          )}
        </p>
      )}
      <ul className="space-y-4">
        {items.map((s) => (
          <li key={s.id} className="rounded-lg border bg-white p-4">
            <p className="font-medium">{s.title}</p>
            <input
              placeholder="Комментарий куратора (для отказа — обязателен)"
              className="mt-2 w-full rounded border px-3 py-2 text-sm"
              value={note[s.id] ?? ""}
              onChange={(e) => setNote({ ...note, [s.id]: e.target.value })}
            />
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                disabled={loading === s.id}
                onClick={() => review(s.id, "approve")}
                className="rounded bg-green-700 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                Одобрить
              </button>
              <button
                type="button"
                disabled={loading === s.id}
                onClick={() => review(s.id, "reject")}
                className="rounded bg-red-700 px-4 py-2 text-sm text-white disabled:opacity-50"
              >
                Отклонить
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
