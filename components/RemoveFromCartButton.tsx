"use client";

import { useRouter } from "next/navigation";

export function RemoveFromCartButton({ artworkId }: { artworkId: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="text-sm text-[var(--color-am-muted)] hover:text-red-600"
      onClick={async () => {
        await fetch(`/api/cart/${artworkId}`, { method: "DELETE" });
        router.refresh();
      }}
    >
      Удалить
    </button>
  );
}
