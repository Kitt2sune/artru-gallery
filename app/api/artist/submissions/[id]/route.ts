import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { approveSubmission, getArtistProfileByUserId, rejectSubmission } from "@/lib/artist/service";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";
import { requireAdmin, requireArtist } from "@/lib/session";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireArtist();
    const { id } = await params;
    const profile = await getArtistProfileByUserId(user.id);
    if (!profile) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

    const [sub] = await db
      .select()
      .from(submissions)
      .where(and(eq(submissions.id, id), eq(submissions.artistProfileId, profile.id)))
      .limit(1);

    if (!sub) return NextResponse.json({ error: "Not found" }, { status: 404 });
    if (sub.status !== "draft" && sub.status !== "rejected") {
      return NextResponse.json({ error: "Заявка уже отправлена" }, { status: 400 });
    }

    await db
      .update(submissions)
      .set({ status: "pending", submittedAt: new Date().toISOString() })
      .where(eq(submissions.id, id));

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await req.json();
    const action = body.action as "approve" | "reject";
    const note = body.note as string | undefined;

    if (action === "approve") {
      const result = await approveSubmission(id, note);
      return NextResponse.json(result);
    }
    if (action === "reject") {
      if (!note) return NextResponse.json({ error: "Укажите причину отказа" }, { status: 400 });
      await rejectSubmission(id, note);
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Forbidden";
    if (msg === "NOT_FOUND") return NextResponse.json({ error: "Заявка не найдена" }, { status: 404 });
    if (msg === "NO_PROFILE") return NextResponse.json({ error: "Профиль художника не найден" }, { status: 400 });
    return NextResponse.json({ error: "Недостаточно прав" }, { status: 403 });
  }
}
