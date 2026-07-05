import Link from "next/link";
import { auth } from "@/lib/auth";
import { HeaderNav } from "./HeaderNav";

export async function Header() {
  const session = await auth();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-am-border)] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="text-xl font-semibold tracking-tight text-[var(--color-am-accent)]">
          ARTRU
        </Link>
        <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--color-am-muted)] md:flex">
          <Link href="/catalog" className="hover:text-[var(--color-am-accent)]">
            Каталог
          </Link>
          <Link href="/designer" className="hover:text-[var(--color-am-accent)]">
            Примерочная
          </Link>
          <Link href="/artist" className="hover:text-[var(--color-am-accent)]">
            Художникам
          </Link>
          <Link href="/#about" className="hover:text-[var(--color-am-accent)]">
            О галерее
          </Link>
        </nav>
        <HeaderNav user={session?.user ?? null} />
      </div>
    </header>
  );
}
