import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, cartItems } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata = { title: "Оформление доставки" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/checkout");

  const rows = await db
    .select({ item: cartItems, artwork: artworks })
    .from(cartItems)
    .innerJoin(artworks, eq(cartItems.artworkId, artworks.id))
    .where(eq(cartItems.userId, session.user.id));

  if (rows.length === 0) redirect("/cart");

  const total = rows.reduce((s, r) => s + r.artwork.price * r.item.quantity, 0);

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Доставка</h1>
      <p className="mt-2 text-[var(--color-am-muted)]">
        К оплате: <strong>{formatPrice(total)}</strong> ({rows.length} поз.)
      </p>
      <CheckoutForm defaultEmail={session.user.email ?? ""} />
    </div>
  );
}
