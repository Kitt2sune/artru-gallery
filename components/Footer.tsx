import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--color-am-border)] bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-3">
        <div>
          <p className="text-lg font-semibold text-[var(--color-am-accent)]">ARTRU</p>
          <p className="mt-2 text-sm text-[var(--color-am-muted)]">
            Галерея современного искусства. Прозрачные покупки, сертификаты подлинности, доставка по России.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-am-muted)]">
            Покупателям
          </p>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <Link href="/catalog" className="hover:text-[var(--color-am-accent)]">
                Каталог
              </Link>
            </li>
            <li>
              <Link href="/artist" className="hover:text-[var(--color-am-accent)]">
                Продать работу
              </Link>
            </li>
            <li>
              <Link href="/designer" className="hover:text-[var(--color-am-accent)]">
                Примерочная дизайнера
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-am-muted)]">
            Контакты
          </p>
          <p className="mt-3 text-sm text-[var(--color-am-muted)]">
            Москва, ул. Арбат, 12
            <br />
            <a href="mailto:hello@artru.gallery" className="hover:text-[var(--color-am-accent)]">
              hello@artru.gallery
            </a>
            <br />
            +7 (495) 123-45-67
          </p>
        </div>
      </div>
      <div className="border-t border-[var(--color-am-border)] py-4 text-center text-xs text-[var(--color-am-muted)]">
        © 2025–2026 ARTRU · ООО «ARTRU» (вымышленный проект)
      </div>
    </footer>
  );
}
