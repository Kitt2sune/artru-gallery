import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { favorites } from "@/lib/db/schema";

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ artworkId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { artworkId } = await params;

  const [exists] = await db
    .select()
    .from(favorites)
    .where(
      and(eq(favorites.userId, session.user.id), eq(favorites.artworkId, artworkId))
    )
    .limit(1);

  if (!exists) {
    await db.insert(favorites).values({ userId: session.user.id, artworkId });
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ artworkId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { artworkId } = await params;
  await db
    .delete(favorites)
    .where(
      and(eq(favorites.userId, session.user.id), eq(favorites.artworkId, artworkId))
    );
  return NextResponse.json({ ok: true });
}
