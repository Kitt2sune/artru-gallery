import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { ARTWORK_TYPES, COLORS, GENRES, SUBJECTS } from "@/lib/catalog/taxonomy";
import { getArtistProfileByUserId } from "@/lib/artist/service";import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";
import { requireArtist } from "@/lib/session";
import { saveUpload } from "@/lib/upload";

const provenanceEntry = z.object({
  date: z.string().min(1),
  event: z.string().min(1),
  place: z.string().min(1),
});

const conditionSchema = z.object({
  overall: z.string().min(1),
  surface: z.string().min(1),
  reverse: z.string().min(1),
  frame: z.string().min(1),
  uv: z.string().min(1),
});

const photoSchema = z.object({
  label: z.string().min(1),
  kind: z.string().min(1),
  url: z.string().min(1),
});

const submissionSchema = z.object({
  title: z.string().min(2),
  year: z.coerce.number().int().min(1900).max(2100),
  medium: z.string().min(2),
  category: z.string().refine((v) => (GENRES as readonly string[]).includes(v), "Выберите жанр"),
  color: z.string().refine((v) => (COLORS as readonly string[]).includes(v), "Выберите цвет"),
  subject: z.string().refine((v) => (SUBJECTS as readonly string[]).includes(v), "Выберите сюжет"),
  artworkType: z
    .string()
    .refine((v) => (ARTWORK_TYPES as readonly string[]).includes(v), "Выберите тип"),
  price: z.coerce.number().int().min(1000),  widthCm: z.coerce.number().int().min(1),
  heightCm: z.coerce.number().int().min(1),
  depthCm: z.coerce.number().int().optional(),
  canvasType: z.string().min(2),
  stretcherType: z.string().optional(),
  frameIncluded: z.coerce.boolean().optional(),
  description: z.string().optional(),
  mainImageUrl: z.string().min(1),
  provenance: z.array(provenanceEntry).min(1),
  condition: conditionSchema,
  photos: z.array(photoSchema).min(3),
});

export async function GET() {
  try {
    const user = await requireArtist();
    const profile = await getArtistProfileByUserId(user.id);
    if (!profile) return NextResponse.json({ items: [] });

    const items = await db
      .select()
      .from(submissions)
      .where(eq(submissions.artistProfileId, profile.id));

    return NextResponse.json({ items });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireArtist();
    const profile = await getArtistProfileByUserId(user.id);
    if (!profile) {
      return NextResponse.json({ error: "Сначала заполните профиль художника" }, { status: 400 });
    }
    if (!profile.bio || profile.bio.length < 20) {
      return NextResponse.json({ error: "Добавьте биографию в профиле (мин. 20 символов)" }, { status: 400 });
    }

    const contentType = req.headers.get("content-type") ?? "";
    let payload: z.infer<typeof submissionSchema>;
    let submitNow = false;

    if (contentType.includes("multipart/form-data")) {
      const fd = await req.formData();
      submitNow = fd.get("submit") === "true";
      const main = fd.get("mainImage");
      let mainImageUrl = String(fd.get("mainImageUrl") ?? "");
      if (main instanceof File && main.size > 0) {
        mainImageUrl = await saveUpload(main, "submissions");
      }

      const photosRaw = JSON.parse(String(fd.get("photosMeta") ?? "[]")) as Array<{
        label: string;
        kind: string;
        fileField?: string;
        url?: string;
      }>;

      const photos = [];
      for (const ph of photosRaw) {
        let url = ph.url ?? "";
        if (ph.fileField) {
          const file = fd.get(ph.fileField);
          if (file instanceof File && file.size > 0) {
            url = await saveUpload(file, "submissions");
          }
        }
        if (url) photos.push({ label: ph.label, kind: ph.kind, url });
      }

      payload = submissionSchema.parse({
        title: fd.get("title"),
        year: fd.get("year"),
        medium: fd.get("medium"),
        category: fd.get("category"),
        color: fd.get("color"),
        subject: fd.get("subject"),
        artworkType: fd.get("artworkType"),
        price: fd.get("price"),        widthCm: fd.get("widthCm"),
        heightCm: fd.get("heightCm"),
        depthCm: fd.get("depthCm") || undefined,
        canvasType: fd.get("canvasType"),
        stretcherType: fd.get("stretcherType") || undefined,
        frameIncluded: fd.get("frameIncluded") === "true",
        description: fd.get("description") || undefined,
        mainImageUrl,
        provenance: JSON.parse(String(fd.get("provenance") ?? "[]")),
        condition: JSON.parse(String(fd.get("condition") ?? "{}")),
        photos,
      });
    } else {
      const body = await req.json();
      submitNow = !!body.submit;
      payload = submissionSchema.parse(body);
    }

    const id = crypto.randomUUID();
    await db.insert(submissions).values({
      id,
      artistProfileId: profile.id,
      status: submitNow ? "pending" : "draft",
      title: payload.title,
      year: payload.year,
      medium: payload.medium,
      category: payload.category,
      color: payload.color,
      subject: payload.subject,
      artworkType: payload.artworkType,
      price: payload.price,      widthCm: payload.widthCm,
      heightCm: payload.heightCm,
      depthCm: payload.depthCm ?? null,
      canvasType: payload.canvasType,
      stretcherType: payload.stretcherType ?? null,
      frameIncluded: payload.frameIncluded ?? false,
      description: payload.description ?? null,
      mainImageUrl: payload.mainImageUrl,
      provenanceJson: JSON.stringify(payload.provenance),
      conditionJson: JSON.stringify(payload.condition),
      photosJson: JSON.stringify(payload.photos),
      submittedAt: submitNow ? new Date().toISOString() : null,
    });

    return NextResponse.json({ id, status: submitNow ? "pending" : "draft" });
  } catch (e) {
    if (e instanceof z.ZodError) {
      return NextResponse.json({ error: "Заполните все обязательные поля отчёта" }, { status: 400 });
    }
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
