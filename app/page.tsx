import Link from "next/link";
import { ArtworkCard } from "@/components/ArtworkCard";
import { db } from "@/lib/db";
import { artworks } from "@/lib/db/schema";
export default async function HomePage() {
  const featured = await db.select().from(artworks).limit(4);

  return (
    <>
      <section className="border-b border-[var(--color-am-border)] bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--color-am-gold)]">
              Галерея современного искусства · с 2026
            </p>
            <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-[var(--color-am-text)] sm:text-5xl">
              Покупайте картины так же просто, как выбираете интерьер
            </h1>
            <p className="mt-6 max-w-xl text-[var(--color-am-muted)]">
              ARTRU — онлайн-каталог оригинальных работ с сертификатом подлинности, отчетностью о провенасе, доставкой по России
              и примерочной для дизайнеров. Более прозрачно, чем на вторичном рынке.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/catalog"
                className="rounded-md bg-[var(--color-am-accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--color-am-accent-hover)]"
              >
                Смотреть каталог
              </Link>
              <Link
                href="/artist"
                className="rounded-md border-2 border-[var(--color-am-gold)] bg-[var(--color-am-gold)]/10 px-6 py-3 text-sm font-semibold text-[var(--color-am-text)] hover:bg-[var(--color-am-gold)]/20"
              >
                Продать работу
              </Link>
              <Link
                href="/designer"
                className="rounded-md border border-[var(--color-am-border)] px-6 py-3 text-sm font-semibold hover:border-[var(--color-am-accent)] hover:text-[var(--color-am-accent)]"
              >
                Примерочная дизайнера
              </Link>
            </div>          </div>
          <div className="grid grid-cols-2 gap-3">
            {featured.slice(0, 2).map((a) => (
              <ArtworkCard key={a.id} artwork={a} />
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold">Новинки сезона</h2>
            <p className="mt-1 text-[var(--color-am-muted)]">Отобрано кураторами ARTRU</p>
          </div>
          <Link href="/catalog" className="text-sm font-medium text-[var(--color-am-accent)] hover:underline">
            Весь каталог →
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((a) => (
            <ArtworkCard key={a.id} artwork={a} />
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--color-am-border)] bg-[var(--color-am-accent)] text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-12 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="text-2xl font-semibold">Вы — художник?</h2>
            <p className="mt-2 max-w-xl text-white/80">
              Оформите страницу автора, приложите отчёт о происхождении и состоянии работы с фотографиями —
              и отправьте заявку на рассмотрение в галерею ARTRU.
            </p>
          </div>
          <Link
            href="/artist/register"
            className="shrink-0 rounded-md bg-white px-6 py-3 text-sm font-semibold text-[var(--color-am-accent)] hover:bg-white/90"
          >
            Начать как художник
          </Link>
        </div>
      </section>

      <section id="about" className="border-t border-[var(--color-am-border)] bg-white">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
          <h2 className="text-2xl font-semibold">В духе современного искусства</h2>
          <p className="mt-4 text-[var(--color-am-muted)]">
            Мы объединяем каталог, экспертизу и сервисы для коллекционеров и дизайнеров: понятный поиск,
            визуализация в интерьере, оформление доставки и сопровождение сделки — без лишней сложности.
          </p>
        </div>
      </section>
    </>
  );
}
