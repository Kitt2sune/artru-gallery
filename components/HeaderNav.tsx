"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

type User = { name?: string | null; email?: string | null; role?: string } | null;

export function HeaderNav({ user }: { user: User }) {
  return (
    <div className="flex items-center gap-2 sm:gap-3">
      {(user?.role === "artist" || user?.role === "admin") && (
        <Link href="/artist" className="hidden text-sm text-[var(--color-am-muted)] hover:text-[var(--color-am-accent)] sm:inline">
          Кабинет
        </Link>
      )}
      {user?.role === "admin" && (
        <Link href="/admin/submissions" className="hidden text-sm text-[var(--color-am-muted)] hover:text-[var(--color-am-accent)] md:inline">
          Модерация 
        </Link>
      )}
      <Link
        href="/favorites"
        className="hidden text-sm text-[var(--color-am-muted)] hover:text-[var(--color-am-accent)] sm:inline"
      >
        Избранное
      </Link>
      <Link
        href="/cart"
        className="rounded-md border border-[var(--color-am-border)] px-3 py-1.5 text-sm font-medium hover:border-[var(--color-am-accent)] hover:text-[var(--color-am-accent)]"
      >
        Корзина
      </Link>
      {user ? (
        <>
          <Link href="/orders" className="hidden text-sm text-[var(--color-am-muted)] hover:text-[var(--color-am-accent)] md:inline">
            Заказы
          </Link>
          <span className="hidden max-w-[120px] truncate text-sm text-[var(--color-am-muted)] lg:inline">
            {user.name ?? user.email}
          </span>
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="text-sm text-[var(--color-am-muted)] hover:text-[var(--color-am-accent)]"
          >
            Выйти
          </button>
        </>
      ) : (
        <Link
          href="/login"
          className="rounded-md bg-[var(--color-am-accent)] px-3 py-1.5 text-sm font-medium text-white hover:bg-[var(--color-am-accent-hover)]"
        >
          Войти
        </Link>
      )}
    </div>
  );
}
