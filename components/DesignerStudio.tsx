"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const API = "/api/fitting";

type ArtworkOption = { id: string; title: string; artist: string; imageUrl: string };
type Point = { x: number; y: number };
type Layout = { ox: number; oy: number; dw: number; dh: number };

function formatApiError(err: Record<string, unknown>): string {
  if (typeof err.error === "string") return err.error;
  if (typeof err.detail === "string") return err.detail;
  if (Array.isArray(err.detail)) {
    return err.detail
      .map((item) => {
        if (typeof item === "string") return item;
        if (item && typeof item === "object" && "msg" in item) {
          return String((item as { msg?: string }).msg ?? "");
        }
        return "";
      })
      .filter(Boolean)
      .join("; ");
  }
  return "Ошибка превью";
}

export function DesignerStudio({ initialArtworkSlug }: { initialArtworkSlug?: string }) {
  const [apiOk, setApiOk] = useState<boolean | null>(null);
  const [artworks, setArtworks] = useState<ArtworkOption[]>([]);
  const [selectedSlug, setSelectedSlug] = useState(initialArtworkSlug ?? "");
  const [sceneId, setSceneId] = useState<string | null>(null);
  const [wallQuad, setWallQuad] = useState<Point[] | null>(null);
  const [pointCount, setPointCount] = useState(0);
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [resultBlobUrl, setResultBlobUrl] = useState<string | null>(null);
  const [resultFilename, setResultFilename] = useState<string | null>(null);
  const [scale, setScale] = useState(85);
  const [shadow, setShadow] = useState(35);
  const [status, setStatus] = useState("Загрузите макет интерьера");

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const layoutRef = useRef<Layout | null>(null);
  const previewTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const resultBlobRef = useRef<string | null>(null);

  const revokeResultBlob = useCallback(() => {
    if (resultBlobRef.current) {
      URL.revokeObjectURL(resultBlobRef.current);
      resultBlobRef.current = null;
    }
    setResultBlobUrl(null);
    setResultFilename(null);
  }, []);

  useEffect(() => {
    fetch(`${API}/health`)
      .then((r) => setApiOk(r.ok))
      .catch(() => setApiOk(false));

    fetch("/api/artworks")
      .then((r) => r.json())
      .then((d) => {
        setArtworks(d.items ?? []);
        if (!initialArtworkSlug && d.items?.[0]) {
          setSelectedSlug(d.items[0].id);
        }
      });
  }, [initialArtworkSlug]);

  const computeLayout = useCallback(
    (canvas: HTMLCanvasElement, img: HTMLImageElement): Layout => {
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = canvas.width / canvas.height;
      let dw: number, dh: number, ox: number, oy: number;
      if (ir > cr) {
        dw = canvas.width;
        dh = canvas.width / ir;
        ox = 0;
        oy = (canvas.height - dh) / 2;
      } else {
        dh = canvas.height;
        dw = canvas.height * ir;
        ox = (canvas.width - dw) / 2;
        oy = 0;
      }
      const layout = { ox, oy, dw, dh };
      layoutRef.current = layout;
      return layout;
    },
    []
  );

  const drawMarkup = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !image) return;

    const L = computeLayout(canvas, image);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(image, L.ox, L.oy, L.dw, L.dh);

    if (!wallQuad?.length) return;

    const pts = wallQuad.map((p) => ({
      x: L.ox + p.x * L.dw,
      y: L.oy + p.y * L.dh,
    }));

    ctx.strokeStyle = "#b8860b";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    ctx.closePath();
    ctx.stroke();
    ctx.setLineDash([]);

    const labels = ["1", "2", "3", "4"];
    pts.forEach((p, i) => {
      ctx.fillStyle = i < pointCount ? "#1e3a5f" : "#b8860b";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff";
      ctx.font = "11px sans-serif";
      ctx.fillText(labels[i], p.x + 10, p.y + 4);
    });
  }, [image, wallQuad, pointCount, computeLayout]);

  useEffect(() => {
    const resize = () => {
      const wrap = canvasRef.current?.parentElement;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;
      const rect = wrap.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      canvas.width = Math.round(rect.width);
      canvas.height = Math.round(rect.height);
      drawMarkup();
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [drawMarkup]);

  useEffect(() => {
    drawMarkup();
  }, [drawMarkup]);

  const saveWall = useCallback(async (quad: Point[]) => {
    if (!sceneId) return;
    await fetch(`${API}/scenes/${sceneId}/wall`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ wall_quad: quad }),
    });
  }, [sceneId]);

  const selectedArtwork = artworks.find((a) => a.id === selectedSlug);

  const requestPreview = useCallback(
    async (
      sid: string,
      slug: string,
      imageUrl: string | undefined,
      quad: Point[],
      scaleVal: number,
      shadowVal: number
    ) => {
      if (!slug || quad.length < 4) return;

      const res = await fetch(`${API}/scenes/${sid}/fit/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          artwork_id: slug,
          image_url: imageUrl,
          wall_quad: quad,
          scale: scaleVal / 100,
          shadow: shadowVal / 100,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setStatus(formatApiError(err as Record<string, unknown>));
        return;
      }

      const blob = await res.blob();
      revokeResultBlob();
      const url = URL.createObjectURL(blob);
      resultBlobRef.current = url;
      setResultBlobUrl(url);
      setResultFilename(`ARTRU-fitting-preview-${slug}.jpg`);
      setStatus("Превью обновлено");
    },
    [revokeResultBlob]
  );

  const schedulePreview = useCallback(
    (
      sid: string,
      slug: string,
      imageUrl: string | undefined,
      quad: Point[] | null,
      scaleVal: number,
      shadowVal: number
    ) => {
      if (!sid || !slug || !quad || quad.length < 4) return;
      if (previewTimerRef.current) clearTimeout(previewTimerRef.current);
      previewTimerRef.current = setTimeout(() => {
        requestPreview(sid, slug, imageUrl, quad, scaleVal, shadowVal);
      }, 200);
    },
    [requestPreview]
  );

  useEffect(() => {
    if (sceneId && wallQuad && wallQuad.length >= 4 && selectedSlug) {
      schedulePreview(sceneId, selectedSlug, selectedArtwork?.imageUrl, wallQuad, scale, shadow);
    }
  }, [sceneId, wallQuad, selectedSlug, selectedArtwork?.imageUrl, scale, shadow, schedulePreview]);

  useEffect(() => () => revokeResultBlob(), [revokeResultBlob]);

  async function uploadFile(file: File) {
    try {
      setStatus("Загрузка макета…");
      revokeResultBlob();

      const fd = new FormData();
      fd.append("file", file);

      const res = await fetch(`${API}/scenes`, { method: "POST", body: fd });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.detail ?? data.error ?? "Ошибка загрузки");
      }

      setSceneId(data.scene_id);
      setWallQuad(data.wall_quad);
      setPointCount(4);

      const img = new Image();
      img.onload = () => {
        setImage(img);
        setStatus("Макет загружен. Кликните 4 угла стены или нажмите «Авто».");
        schedulePreview(data.scene_id, selectedSlug, selectedArtwork?.imageUrl, data.wall_quad, scale, shadow);
      };
      img.onerror = () => {
        setStatus("Макет загружен на сервер, но превью не отображается");
      };
      img.src = `${API}/scenes/${data.scene_id}/image?t=${Date.now()}`;
    } catch (e) {
      setStatus(e instanceof Error ? e.message : "Ошибка загрузки");
    }
  }

  async function runDetect() {
    if (!sceneId) return;
    setStatus("Анализ стены…");
    const res = await fetch(`${API}/scenes/${sceneId}/detect-wall`, { method: "POST" });
    const data = await res.json();
    if (!res.ok) {
      setStatus(data.detail ?? "Ошибка автоопределения");
      return;
    }
    setWallQuad(data.wall_quad);
    setPointCount(4);
    await saveWall(data.wall_quad);
    setStatus("Плоскость определена");
    schedulePreview(sceneId, selectedSlug, selectedArtwork?.imageUrl, data.wall_quad, scale, shadow);
  }

  async function renderFinal() {
    if (!sceneId || !wallQuad || wallQuad.length < 4) return;
    setStatus("Сборка примерки…");
    const res = await fetch(`${API}/scenes/${sceneId}/fit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        artwork_id: selectedSlug,
        image_url: selectedArtwork?.imageUrl,
        wall_quad: wallQuad,
        scale: scale / 100,
        shadow: shadow / 100,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      revokeResultBlob();
      const url = `${API}/outputs/${data.output_file}?t=${Date.now()}`;
      setResultBlobUrl(url);
      setResultFilename(data.output_file ?? `ARTRU-fitting-${selectedSlug}.jpg`);
      setStatus("Готово");
    } else {
      setStatus(data.detail ?? formatApiError(data as Record<string, unknown>));
    }
  }

  async function downloadResult() {
    if (!resultBlobUrl) return;
    const name = resultFilename ?? `ARTRU-fitting-${selectedSlug || "result"}.jpg`;
    try {
      const res = await fetch(resultBlobUrl);
      if (!res.ok) throw new Error("fetch failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setStatus("Не удалось скачать результат");
    }
  }

  function onCanvasClick(e: React.MouseEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!image || !canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const L = layoutRef.current ?? computeLayout(canvas, image);

    if (x < L.ox || x > L.ox + L.dw || y < L.oy || y > L.oy + L.dh) return;

    const norm: Point = {
      x: Math.max(0, Math.min(1, (x - L.ox) / L.dw)),
      y: Math.max(0, Math.min(1, (y - L.oy) / L.dh)),
    };

    const next = pointCount >= 4 ? [norm] : [...(wallQuad ?? []), norm];
    setWallQuad(next);
    setPointCount(next.length);

    if (next.length === 4) {
      saveWall(next);
      if (sceneId) schedulePreview(sceneId, selectedSlug, selectedArtwork?.imageUrl, next, scale, shadow);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Примерочная дизайнера</h1>
      <p className="mt-2 max-w-2xl text-[var(--color-am-muted)]">
        Загрузите макет, отметьте 4 угла стены (верх-лево → верх-право → низ-право → низ-лево),
        выберите картину и настройте масштаб.
      </p>
      <p
        className={`mt-4 inline-block rounded px-3 py-1 text-sm ${
          apiOk === false ? "bg-red-50 text-red-800" : apiOk ? "bg-green-50 text-green-800" : "bg-gray-100"
        }`}
      >
        {apiOk === false
          ? "Сервер примерочной недоступен. Запустите: npm run fitting"
          : apiOk
            ? "Сервер примерочной подключён"
            : "Проверка сервера…"}
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        <aside className="space-y-6">
          <div className="rounded-lg border border-[var(--color-am-border)] bg-white p-4">
            <h2 className="text-xs font-semibold uppercase text-[var(--color-am-muted)]">1. Макет</h2>
            <label className="mt-2 flex cursor-pointer flex-col items-center rounded border border-dashed border-[var(--color-am-border)] p-4 text-center text-sm hover:border-[var(--color-am-accent)]">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) uploadFile(f);
                  e.target.value = "";
                }}
              />
              Выберите JPG/PNG
            </label>
            <p className="mt-2 text-xs text-[var(--color-am-muted)]">{status}</p>
          </div>

          <div className="rounded-lg border border-[var(--color-am-border)] bg-white p-4">
            <h2 className="text-xs font-semibold uppercase text-[var(--color-am-muted)]">2. Стена</h2>
            <p className="mt-1 text-xs text-[var(--color-am-muted)]">
              Точек: {pointCount}/4
            </p>
            <button
              type="button"
              disabled={!sceneId}
              onClick={() => {
                setWallQuad(null);
                setPointCount(0);
              }}
              className="mt-2 w-full rounded border py-2 text-sm disabled:opacity-50"
            >
              Сбросить точки
            </button>
            <button
              type="button"
              disabled={!sceneId}
              onClick={runDetect}
              className="mt-2 w-full rounded bg-[var(--color-am-accent)] py-2 text-sm text-white disabled:opacity-50"
            >
              Авто (CV)
            </button>
          </div>

          <div className="rounded-lg border border-[var(--color-am-border)] bg-white p-4">
            <h2 className="text-xs font-semibold uppercase text-[var(--color-am-muted)]">3. Картина</h2>
            <select
              value={selectedSlug}
              onChange={(e) => setSelectedSlug(e.target.value)}
              className="mt-2 w-full rounded border px-2 py-2 text-sm"
            >
              {artworks.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
            <label className="mt-3 block text-xs">
              Масштаб: {scale}%
              <input
                type="range"
                min={40}
                max={110}
                value={scale}
                onChange={(e) => setScale(+e.target.value)}
                className="mt-1 w-full"
              />
            </label>
            <label className="mt-2 block text-xs">
              Тень: {shadow}%
              <input
                type="range"
                min={0}
                max={80}
                value={shadow}
                onChange={(e) => setShadow(+e.target.value)}
                className="mt-1 w-full"
              />
            </label>
            <button
              type="button"
              disabled={!sceneId || pointCount < 4}
              onClick={renderFinal}
              className="mt-4 w-full rounded bg-[var(--color-am-accent)] py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              Собрать примерку
            </button>
          </div>
        </aside>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-medium">Разметка</p>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-gray-200">
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full cursor-crosshair"
                onClick={onCanvasClick}
              />
              {!image && (
                <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-sm text-[var(--color-am-muted)]">
                  Загрузите макет
                </p>
              )}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium">Результат</p>
            <div className="relative aspect-[4/3] overflow-hidden rounded-lg border bg-white">
              {resultBlobUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={resultBlobUrl} alt="Результат" className="h-full w-full object-contain" />
              ) : (
                <p className="flex h-full items-center justify-center text-sm text-[var(--color-am-muted)]">
                  Превью появится после 4 точек
                </p>
              )}
            </div>
            {resultBlobUrl && (
              <button
                type="button"
                onClick={downloadResult}
                className="mt-3 w-full rounded-md border border-[var(--color-am-border)] bg-white px-4 py-2.5 text-sm font-semibold hover:border-[var(--color-am-accent)] hover:text-[var(--color-am-accent)]"
              >
                ↓ Скачать результат (JPG)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
