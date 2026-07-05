import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { getReportBundleBySlug } from "@/lib/artist/service";
import { generateArtworkReportPdf } from "@/lib/artist/generate-pdf";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";
import { requireAdmin } from "@/lib/session";

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bundle = await getReportBundleBySlug(slug);
  if (!bundle) {
    return NextResponse.json({ error: "Отчёт не найден" }, { status: 404 });
  }

  try {
    const pdf = await generateArtworkReportPdf(bundle);
    return new NextResponse(new Uint8Array(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="ARTRU-report-${slug}.pdf"`,
      },
    });
  } catch {
    return NextResponse.json({ error: "Ошибка генерации PDF" }, { status: 500 });
  }
}

export async function POST() {
  try {
    await requireAdmin();
    const pending = await db
      .select()
      .from(submissions)
      .where(eq(submissions.status, "pending"));
    return NextResponse.json({ items: pending });
  } catch {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
}
