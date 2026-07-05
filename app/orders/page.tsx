import Link from "next/link";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { orders } from "@/lib/db/schema";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Мои заказы" };

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login?callbackUrl=/orders");

  const { created } = await searchParams;
  const list = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, session.user.id));

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold">Мои заказы</h1>
      {created && (
        <p className="mt-4 rounded-lg bg-green-50 p-4 text-sm text-green-800">
          Заказ оформлен. Номер: <strong>{created}</strong>. Менеджер свяжется с вами для подтверждения доставки.
        </p>
      )}
      <ul className="mt-8 space-y-4">
        {list.length === 0 ? (
          <li className="text-[var(--color-am-muted)]">Заказов пока нет.</li>
        ) : (
          list.map((o) => (
            <li key={o.id} className="rounded-lg border border-[var(--color-am-border)] bg-white p-4">
              <div className="flex justify-between">
                <span className="font-mono text-sm">{o.id.slice(0, 8)}…</span>
                <span className="text-sm capitalize text-[var(--color-am-muted)]">{o.status}</span>
              </div>
              <p className="mt-2 font-semibold">{formatPrice(o.total)}</p>
              <p className="mt-1 text-sm text-[var(--color-am-muted)]">
                {o.deliveryCity}, {o.deliveryAddress}
              </p>
              <p className="text-xs text-[var(--color-am-muted)]">{o.createdAt}</p>
            </li>
          ))
        )}
      </ul>
      <Link href="/catalog" className="mt-8 inline-block text-[var(--color-am-accent)] hover:underline">
        ← В каталог
      </Link>
    </div>
  );
}
