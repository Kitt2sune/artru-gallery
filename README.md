# ARTRU — галерея современного искусства

Next.js + Drizzle ORM + Python-примерочная для дизайнеров. Дизайн в духе [АРТ-МОСТ](https://art-most.com/).

## Docker (продакшен, 24/7)

Подробная таблица DNS: **[deploy/DNS.md](deploy/DNS.md)**

### Домены (выдайте A-записи на IP сервера)

| Сервис | Домен |
|--------|-------|
| Сайт | **artru.gallery** |
| API примерочной | **fitting.artru.gallery** |

Пример IP для DNS: `203.0.113.10` → замените на IP вашего VPS.

### Запуск

```bash
cp .env.docker.example .env
# Заполните SERVER_IP, AUTH_SECRET, при необходимости домены

docker compose up -d --build
```

Сервисы перезапускаются автоматически (`restart: unless-stopped`). HTTPS — через Caddy (Let's Encrypt).

### Локально в Docker (без доменов)

```bash
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d --build
```

---

## Запуск (разработка)

### 1. Next.js (сайт, каталог, корзина, авторизация)

```bash
cd artru-gallery
npm install
npm run db:push
npm run db:seed
npm run dev
```

Сайт: http://localhost:3000

**Демо-аккаунты:** `demo@artru.gallery` / `demo1234` (покупатель) · `artist@artru.gallery` / `demo1234` (художник) · `admin@artru.gallery` / `demo1234` (модерация)

### 2. Python-примерочная (отдельный терминал)

```bash
.\.venv\Scripts\activate   # Windows
pip install -r requirements.txt
npm run fitting
# или: python run.py
```

API: http://127.0.0.1:8000/docs  
Примерочная в Next.js проксируется на `/fitting-api/*`.

## Возможности

- Каталог с **реальными фото** (Unsplash) современного искусства
- **Поиск в каталоге** — художник, название, размеры, цена, цвет, жанр, сюжет, тип
- **Корзина**, **избранное**, **регистрация / вход** (NextAuth + SQLite)
- **Оформление доставки** — заказ в БД
- **PDF-отчёт** на карточке товара (провенанс, состояние, фото)
- **Кабинет художника** — профиль, подача работ на модерацию
- **Примерочная дизайнера** — загрузка макета интерьера, CV-разметка стены, проекция картины

### Кабинет художника

1. На главной — **«Продать работу»** → `/artist/register` (или войти как `artist@artru.gallery`)
2. **Профиль** — псевдоним, биография, фото, город (`/artist/profile`)
3. **Новая заявка** — описание работы, провенанс, состояние, параметры холста, 6 фотографий (`/artist/submissions/new`)
4. Отправка на модерацию → админ одобряет в `/admin/submissions` → работа попадает в каталог
5. Покупатель скачивает **PDF-отчёт** на карточке товара перед покупкой

## Стек

| Часть | Технологии |
|--------|------------|
| Frontend | Next.js 15, React 19, Tailwind 4 |
| БД | SQLite (libSQL), Drizzle ORM |
| Auth | Auth.js (NextAuth v5), bcrypt |
| Примерочная | FastAPI, OpenCV |

## Структура

- `app/` — страницы и API Routes
- `lib/db/` — схема Drizzle
- `components/` — UI
- `backend/` — Python fitting API
- `legacy/` — старый статический прототип
- `scripts/seed.ts` — наполнение каталога

## Переменные окружения

Скопируйте `.env.example` → `.env.local` (уже есть шаблон).
