import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, cartItems, orderItems, orders } from "@/lib/db/schema";

const orderSchema = z.object({
  deliveryName: z.string().min(2),
  deliveryPhone: z.string().min(10),
  deliveryEmail: z.string().email(),
  deliveryCity: z.string().min(2),
  deliveryAddress: z.string().min(5),
  deliveryZip: z.string().optional(),
  deliveryNotes: z.string().optional(),
});

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const list = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, session.user.id));

  return NextResponse.json({ orders: list });
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Некорректные данные доставки" }, { status: 400 });
  }

  const cart = await db
    .select({ item: cartItems, artwork: artworks })
    .from(cartItems)
    .innerJoin(artworks, eq(cartItems.artworkId, artworks.id))
    .where(eq(cartItems.userId, session.user.id));

  if (cart.length === 0) {
    return NextResponse.json({ error: "Корзина пуста" }, { status: 400 });
  }

  const total = cart.reduce((s, row) => s + row.artwork.price * row.item.quantity, 0);
  const orderId = crypto.randomUUID();

  await db.insert(orders).values({
    id: orderId,
    userId: session.user.id,
    total,
    status: "pending",
    ...parsed.data,
  });

  for (const row of cart) {
    await db.insert(orderItems).values({
      orderId,
      artworkId: row.artwork.id,
      title: row.artwork.title,
      price: row.artwork.price,
      quantity: row.item.quantity,
    });
  }

  await db.delete(cartItems).where(eq(cartItems.userId, session.user.id));

  return NextResponse.json({ orderId, total });
}
