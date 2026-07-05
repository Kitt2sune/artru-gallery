"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function AddToCartButton({ artworkId }: { artworkId: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function add() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/cart", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ artworkId }),
    });
    setLoading(false);
    if (res.status === 401) {
      router.push("/login?callbackUrl=" + encodeURIComponent(window.location.pathname));
      return;
    }
    if (res.ok) {
      router.push("/cart");
      router.refresh();
      return;
    }
    setError("Не удалось добавить в корзину");
  }

  return (
    <div className="w-full sm:flex-1">
      <button
        type="button"
        onClick={add}
        disabled={loading}
        className="w-full rounded-md bg-[var(--color-am-accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-am-accent-hover)] disabled:opacity-60"
      >
        {loading ? "Добавляем…" : "В корзину"}
      </button>
      {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
