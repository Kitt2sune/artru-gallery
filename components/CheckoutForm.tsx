"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function CheckoutForm({ defaultEmail }: { defaultEmail: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deliveryName: fd.get("deliveryName"),
        deliveryPhone: fd.get("deliveryPhone"),
        deliveryEmail: fd.get("deliveryEmail"),
        deliveryCity: fd.get("deliveryCity"),
        deliveryAddress: fd.get("deliveryAddress"),
        deliveryZip: fd.get("deliveryZip"),
        deliveryNotes: fd.get("deliveryNotes"),
      }),
    });
    setLoading(false);
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Ошибка оформления");
      return;
    }
    router.push(`/orders?created=${data.orderId}`);
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      <label className="block text-sm">
        ФИО получателя
        <input name="deliveryName" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Телефон
        <input name="deliveryPhone" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Email
        <input name="deliveryEmail" type="email" required defaultValue={defaultEmail} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Город
        <input name="deliveryCity" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Адрес доставки
        <input name="deliveryAddress" required className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Индекс
        <input name="deliveryZip" className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Комментарий
        <textarea name="deliveryNotes" rows={3} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded bg-[var(--color-am-accent)] py-3 font-semibold text-white disabled:opacity-60"
      >
        {loading ? "Оформляем…" : "Подтвердить заказ"}
      </button>
    </form>
  );
}
