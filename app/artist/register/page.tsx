"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function ArtistRegisterPage() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await fetch("/api/artist/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: fd.get("email"),
        password: fd.get("password"),
        name: fd.get("name"),
        pseudonym: fd.get("pseudonym"),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Ошибка регистрации");
      return;
    }
    router.push("/login?callbackUrl=/artist");
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Регистрация художника</h1>
      <p className="mt-2 text-sm text-[var(--color-am-muted)]">
        Создайте аккаунт, оформите страницу автора и отправьте работу на рассмотрение в галерею ARTRU.
      </p>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          Псевдоним для каталога *
          <input name="pseudonym" required className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm">
          Имя (для кабинета)
          <input name="name" className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm">
          Email *
          <input name="email" type="email" required className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm">
          Пароль *
          <input name="password" type="password" required minLength={6} className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="w-full rounded bg-[var(--color-am-accent)] py-3 text-white">
          Создать аккаунт художника
        </button>
      </form>
      <p className="mt-4 text-sm">
        Уже есть аккаунт?{" "}
        <Link href="/login?callbackUrl=/artist" className="text-[var(--color-am-accent)]">
          Войти
        </Link>
      </p>
    </div>
  );
}
