import { eq } from "drizzle-orm";
import { getArtworkBySlugParam } from "@/lib/artwork-slug";
import { dimensionsLabel } from "@/lib/catalog/taxonomy";
import { db } from "@/lib/db";
import {  artistProfiles,
  artworkReports,
  artworks,
  submissions,
  type CanvasInfo,
  type ConditionReport,
  type ProvenanceEntry,
  type ReportPhoto,
} from "@/lib/db/schema";
import { syncFittingCatalog } from "@/lib/fitting/sync-catalog";
import { slugify } from "@/lib/upload";

function parseJson<T>(raw: string, fallback: T): T {  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export async function getArtistProfileByUserId(userId: string) {
  const [profile] = await db
    .select()
    .from(artistProfiles)
    .where(eq(artistProfiles.userId, userId))
    .limit(1);
  return profile ?? null;
}

export async function getReportByArtworkId(artworkId: string) {
  const [report] = await db
    .select()
    .from(artworkReports)
    .where(eq(artworkReports.artworkId, artworkId))
    .limit(1);
  return report ?? null;
}

export async function getReportBundleBySlug(rawSlug: string) {
  const artwork = await getArtworkBySlugParam(rawSlug);
  if (!artwork) return null;
  const report = await getReportByArtworkId(artwork.id);
  if (!report) return null;

  const [profile] = artwork.artistProfileId
    ? await db
        .select()
        .from(artistProfiles)
        .where(eq(artistProfiles.id, artwork.artistProfileId))
        .limit(1)
    : [null];

  return {
    artwork,
    artist: profile,
    provenance: parseJson<ProvenanceEntry[]>(report.provenanceJson, []),
    condition: parseJson<ConditionReport>(report.conditionJson, {
      overall: "",
      surface: "",
      reverse: "",
      frame: "",
      uv: "",
    }),
    photos: parseJson<ReportPhoto[]>(report.photosJson, []),
    canvas: parseJson<CanvasInfo>(report.canvasJson, {
      widthCm: 0,
      heightCm: 0,
      canvasType: "",
    }),
    inspectorNote: report.inspectorNote,
  };
}

export async function approveSubmission(submissionId: string, reviewNote?: string) {
  const [sub] = await db
    .select()
    .from(submissions)
    .where(eq(submissions.id, submissionId))
    .limit(1);
  if (!sub) throw new Error("NOT_FOUND");

  const [profile] = await db
    .select()
    .from(artistProfiles)
    .where(eq(artistProfiles.id, sub.artistProfileId))
    .limit(1);
  if (!profile) throw new Error("NO_PROFILE");

  const slugBase = slugify(`${sub.title}-${profile.pseudonym}`);
  const slug = `${slugBase}-${Date.now().toString(36)}`;
  const artworkId = crypto.randomUUID();
  const inventory = `ARTRU-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const canvas: CanvasInfo = {
    widthCm: sub.widthCm,
    heightCm: sub.heightCm,
    depthCm: sub.depthCm,
    canvasType: sub.canvasType,
    stretcherType: sub.stretcherType,
    frameIncluded: !!sub.frameIncluded,
  };

  await db.insert(artworks).values({
    id: artworkId,
    slug,
    title: sub.title,
    artist: profile.pseudonym,
    year: sub.year,
    medium: sub.medium,
    dimensions: dimensionsLabel(sub.widthCm, sub.heightCm, sub.depthCm),
    widthCm: sub.widthCm,
    heightCm: sub.heightCm,
    price: sub.price,
    imageUrl: sub.mainImageUrl,
    category: sub.category,
    color: sub.color,
    subject: sub.subject,
    artworkType: sub.artworkType,    inventory,
    certificate: `CERT-${inventory}-A`,
    description: sub.description,
    artistProfileId: profile.id,
    submissionId: sub.id,
  });

  await db.insert(artworkReports).values({
    artworkId,
    provenanceJson: sub.provenanceJson,
    conditionJson: sub.conditionJson,
    photosJson: sub.photosJson,
    canvasJson: JSON.stringify(canvas),
    inspectorNote:
      reviewNote ??
      "Работа прошла экспертизу ARTRU. Отчёт сформирован на основании материалов художника и осмотра куратора.",
  });

  await db
    .update(submissions)
    .set({
      status: "approved",
      artworkId,
      reviewNote: reviewNote ?? null,
      reviewedAt: new Date().toISOString(),
    })
    .where(eq(submissions.id, submissionId));

  await syncFittingCatalog().catch(() => undefined);

  return { artworkId, slug };
}

export async function rejectSubmission(submissionId: string, reviewNote: string) {
  await db
    .update(submissions)
    .set({
      status: "rejected",
      reviewNote,
      reviewedAt: new Date().toISOString(),
    })
    .where(eq(submissions.id, submissionId));
}
