import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { cartItems } from "@/lib/db/schema";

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
    .delete(cartItems)
    .where(
      and(eq(cartItems.userId, session.user.id), eq(cartItems.artworkId, artworkId))
    );
  return NextResponse.json({ ok: true });
}
