import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { artworks } from "@/lib/db/schema";

export async function GET() {
  const items = await db.select().from(artworks);
  return NextResponse.json({
    items: items.map((a) => ({
      id: a.slug,
      title: a.title,
      artist: a.artist,
      imageUrl: a.imageUrl,
    })),
  });
}
