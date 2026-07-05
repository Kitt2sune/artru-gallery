"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";

const AUTH_ERRORS: Record<string, string> = {
  CredentialsSignin: "Неверный email или пароль",
  MissingCSRF: "Ошибка безопасности. Обновите страницу и попробуйте снова",
  Configuration: "Ошибка конфигурации входа. Проверьте AUTH_SECRET в .env.local",
};

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl") ?? "/";
  const urlError = params.get("error");
  const [error, setError] = useState(
    urlError ? (AUTH_ERRORS[urlError] ?? "Не удалось войти") : ""
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    const res = await signIn("credentials", {
      email: fd.get("email"),
      password: fd.get("password"),
      redirect: false,
    });
    if (res?.error) setError("Неверный email или пароль");
    else router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold">Вход</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm">
          Email
          <input name="email" type="email" required className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        <label className="block text-sm">
          Пароль
          <input name="password" type="password" required className="mt-1 w-full rounded border px-3 py-2" />
        </label>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button type="submit" className="w-full rounded bg-[var(--color-am-accent)] py-3 text-white">
          Войти
        </button>
      </form>
      <p className="mt-4 text-sm text-[var(--color-am-muted)]">
        Нет аккаунта?{" "}
        <Link href="/register" className="text-[var(--color-am-accent)] hover:underline">
          Регистрация
        </Link>
      </p>
      <p className="mt-6 rounded bg-[var(--color-am-bg)] p-3 text-xs text-[var(--color-am-muted)]">
        Демо: demo@artru.gallery / demo1234<br />
        Художник: artist@artru.gallery / demo1234<br />
        Админ: admin@artru.gallery / demo1234
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
