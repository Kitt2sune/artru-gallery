"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function FavoriteButton({
  artworkId,
  initialActive,
}: {
  artworkId: string;
  initialActive: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState(initialActive);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function toggle() {
    setLoading(true);
    setError("");
    const res = await fetch(`/api/favorites/${artworkId}`, {
      method: active ? "DELETE" : "POST",
    });
    setLoading(false);
    if (res.status === 401) {
      router.push("/login?callbackUrl=" + encodeURIComponent(window.location.pathname));
      return;
    }
    if (res.ok) {
      setActive(!active);
      router.refresh();
      return;
    }
    setError("Не удалось обновить избранное");
  }

  return (
    <div className="sm:flex-1">
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={`rounded-md border px-4 py-3 text-sm font-medium transition-colors ${
        active
          ? "border-[var(--color-am-gold)] bg-amber-50 text-[var(--color-am-gold)]"
          : "border-[var(--color-am-border)] hover:border-[var(--color-am-accent)]"
      }`}
      aria-pressed={active}
    >
      {active ? "♥ В избранном" : "♡ В избранное"}
    </button>
    {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
    </div>
  );
}
