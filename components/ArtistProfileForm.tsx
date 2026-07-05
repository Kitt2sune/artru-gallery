"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Profile = {
  pseudonym: string;
  bio: string | null;
  city: string | null;
  photoUrl: string | null;
};

export function ArtistProfileForm({ profile }: { profile: Profile }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/artist/profile", { method: "PUT", body: fd });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "Ошибка сохранения");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="max-w-xl space-y-4 rounded-lg border bg-white p-6">
      {profile.photoUrl && (
        <div className="relative h-24 w-24 overflow-hidden rounded-full">
          <Image src={profile.photoUrl} alt="" fill className="object-cover" />
        </div>
      )}
      <label className="block text-sm">
        Псевдоним / имя для каталога *
        <input name="pseudonym" required defaultValue={profile.pseudonym} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Город
        <input name="city" defaultValue={profile.city ?? ""} className="mt-1 w-full rounded border px-3 py-2" />
      </label>
      <label className="block text-sm">
        Биография *
        <textarea
          name="bio"
          required
          minLength={20}
          rows={6}
          defaultValue={profile.bio ?? ""}
          placeholder="Расскажите о себе, образовании, выставках…"
          className="mt-1 w-full rounded border px-3 py-2"
        />
      </label>
      <label className="block text-sm">
        Фото художника
        <input name="photo" type="file" accept="image/*" className="mt-1 w-full text-sm" />
      </label>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="rounded bg-[var(--color-am-accent)] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
      >
        {loading ? "Сохранение…" : "Сохранить профиль"}
      </button>
    </form>
  );
}
