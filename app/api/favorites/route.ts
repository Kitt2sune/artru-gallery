import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, favorites } from "@/lib/db/schema";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select({ artwork: artworks })
    .from(favorites)
    .innerJoin(artworks, eq(favorites.artworkId, artworks.id))
    .where(eq(favorites.userId, session.user.id));

  return NextResponse.json({ items: rows.map((r) => r.artwork) });
}
