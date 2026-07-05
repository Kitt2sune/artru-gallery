"use client";

import { useState } from "react";

export function DownloadReportButton({ slug }: { slug: string; title?: string }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function download() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/artworks/${encodeURIComponent(slug)}/report`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError((data as { error?: string }).error ?? "Не удалось сформировать PDF");
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ARTRU-report-${slug}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Ошибка загрузки отчёта");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={download}
        disabled={loading}
        className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[var(--color-am-border)] bg-white px-4 py-3 text-sm font-semibold hover:border-[var(--color-am-accent)] hover:text-[var(--color-am-accent)] disabled:opacity-50"
      >
        {loading ? "Формирование PDF…" : "↓ Скачать отчёт о состоянии (PDF)"}
      </button>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}

export function ReportNote() {
  return (
    <p className="text-xs text-[var(--color-am-muted)]">
      PDF содержит провенанс, состояние, параметры холста и фотофиксацию с разных сторон.
    </p>
  );
}
