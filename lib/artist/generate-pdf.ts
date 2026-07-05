import fs from "fs";
import path from "path";
import PDFDocument from "pdfkit";
import type { getReportBundleBySlug } from "@/lib/artist/service";

type ReportBundle = NonNullable<Awaited<ReturnType<typeof getReportBundleBySlug>>>;

const FONT_URL =
  "https://github.com/googlefonts/noto-fonts/raw/main/hinted/ttf/NotoSans/NotoSans-Regular.ttf";
const FONT_PATH = path.join(process.cwd(), "data", "fonts", "NotoSans-Regular.ttf");

async function ensureFont() {
  if (fs.existsSync(FONT_PATH)) return FONT_PATH;
  fs.mkdirSync(path.dirname(FONT_PATH), { recursive: true });
  const res = await fetch(FONT_URL);
  if (!res.ok) throw new Error("Не удалось загрузить шрифт для PDF");
  fs.writeFileSync(FONT_PATH, Buffer.from(await res.arrayBuffer()));
  return FONT_PATH;
}

export async function generateArtworkReportPdf(bundle: ReportBundle): Promise<Buffer> {
  const fontPath = await ensureFont();
  const doc = new PDFDocument({ margin: 48, size: "A4" });
  const chunks: Buffer[] = [];

  doc.on("data", (c) => chunks.push(c));

  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });

  doc.registerFont("Noto", fontPath);
  doc.font("Noto");

  doc.fontSize(22).fillColor("#1e3a5f").text("ARTRU", { continued: false });
  doc.fontSize(11).fillColor("#5c574f").text("Отчёт о состоянии и провенансе");
  doc.moveDown(1.2);

  doc.fontSize(18).fillColor("#1a1814").text(bundle.artwork.title);
  doc.fontSize(11).fillColor("#5c574f");
  doc.text(
    [
      bundle.artwork.artist,
      bundle.artwork.year,
      bundle.artwork.medium,
      bundle.artwork.dimensions,
    ].join(" · ")
  );
  doc.text(`Инв. № ${bundle.artwork.inventory}`);
  if (bundle.artwork.certificate) doc.text(`Сертификат: ${bundle.artwork.certificate}`);
  doc.moveDown();

  doc.fontSize(13).fillColor("#8b3a2a").text("1. Состояние работы");
  doc.fontSize(10).fillColor("#1a1814");
  const c = bundle.condition;
  doc.text(`Общая оценка: ${c.overall}`);
  doc.text(`Поверхность: ${c.surface}`);
  doc.text(`Оборот: ${c.reverse}`);
  doc.text(`Подрамник / рама: ${c.frame}`);
  doc.text(`УФ-осмотр: ${c.uv}`);
  doc.moveDown();

  doc.fontSize(13).fillColor("#8b3a2a").text("2. Параметры холста");
  doc.fontSize(10).fillColor("#1a1814");
  const cv = bundle.canvas;
  doc.text(`Размер: ${cv.widthCm} × ${cv.heightCm}${cv.depthCm ? ` × ${cv.depthCm}` : ""} см`);
  doc.text(`Основа: ${cv.canvasType}`);
  if (cv.stretcherType) doc.text(`Подрамник: ${cv.stretcherType}`);
  doc.text(`Рама в комплекте: ${cv.frameIncluded ? "да" : "нет"}`);
  doc.moveDown();

  doc.fontSize(13).fillColor("#8b3a2a").text("3. Провенанс");
  doc.fontSize(10).fillColor("#1a1814");
  if (bundle.provenance.length === 0) {
    doc.text("Данные не указаны.");
  } else {
    bundle.provenance.forEach((p, i) => {
      doc.text(`${i + 1}. [${p.date}] ${p.event} — ${p.place}`);
    });
  }
  doc.moveDown();

  doc.fontSize(13).fillColor("#8b3a2a").text("4. Фотофиксация");
  doc.fontSize(9).fillColor("#5c574f");
  bundle.photos.forEach((ph) => doc.text(`• ${ph.label}: ${ph.url}`));
  doc.moveDown();

  if (bundle.inspectorNote) {
    doc.fontSize(13).fillColor("#8b3a2a").text("5. Заключение");
    doc.fontSize(10).fillColor("#1a1814").text(bundle.inspectorNote);
  }

  if (bundle.artist?.bio) {
    doc.moveDown();
    doc.fontSize(13).fillColor("#8b3a2a").text("Об авторе");
    doc.fontSize(10).fillColor("#1a1814").text(`${bundle.artist.pseudonym}: ${bundle.artist.bio}`);
  }

  doc.end();
  return done;
}
