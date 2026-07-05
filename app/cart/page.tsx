import Link from "next/link";
import { ArtworkImage } from "@/components/ArtworkImage";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { artworks, cartItems } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";
import { RemoveFromCartButton } from "@/components/RemoveFromCartButton";

export const metadata = { title: "Корзина" };

export default async function CartPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/cart");

  const rows = await db
    .select({ item: cartItems, artwork: artworks })
    .from(cartItems)
    .innerJoin(artworks, eq(cartItems.artworkId, artworks.id))
    .where(eq(cartItems.userId, session.user.id));

  const total = rows.reduce((s, r) => s + r.artwork.price * r.item.quantity, 0);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Корзина</h1>
      {rows.length === 0 ? (
        <p className="mt-8 text-[var(--color-am-muted)]">
          Корзина пуста.{" "}
          <Link href="/catalog" className="text-[var(--color-am-accent)] hover:underline">
            Перейти в каталог
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-8 divide-y border-t">
            {rows.map(({ item, artwork }) => (
              <li key={item.id} className="flex gap-4 py-6">
                <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded bg-gray-100">
                  <ArtworkImage src={artwork.imageUrl} alt={artwork.title} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <Link href={`/artwork/${artwork.slug}`} className="font-semibold hover:text-[var(--color-am-accent)]">
                    {artwork.title}
                  </Link>
                  <p className="text-sm text-[var(--color-am-muted)]">{artwork.artist}</p>
                  <p className="mt-1 font-semibold">{formatPrice(artwork.price)}</p>
                </div>
                <RemoveFromCartButton artworkId={artwork.id} />
              </li>
            ))}
          </ul>
          <div className="mt-8 flex items-center justify-between border-t pt-6">
            <p className="text-xl font-semibold">Итого: {formatPrice(total)}</p>
            <Link
              href="/checkout"
              className="rounded-md bg-[var(--color-am-accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-am-accent-hover)]"
            >
              Оформить доставку
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
