"""
Генерация документации ARTRU Gallery в формате Word (.docx)
по структуре выпускной квалификационной работы.
"""
from pathlib import Path

import matplotlib.pyplot as plt
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Inches, Pt
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "docs" / "ARTRU-Gallery-Opisanie-prilozheniya.docx"
OUT_FALLBACK = ROOT / "docs" / "ARTRU-Gallery-Opisanie-prilozheniya-ER.docx"
ER_DIAGRAM = ROOT / "docs" / "er-diagram.png"


def add_heading(doc: Document, text: str, level: int = 1):
    doc.add_heading(text, level=level)


def add_para(doc: Document, text: str, bold: bool = False):
    p = doc.add_paragraph()
    run = p.add_run(text)
    run.bold = bold
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.first_line_indent = Cm(1.25)
    return p


def add_bullet(doc: Document, text: str):
    doc.add_paragraph(text, style="List Bullet")


def add_figure_caption(doc: Document, text: str):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    run = p.add_run(text)
    run.italic = True
    run.font.size = Pt(12)


def draw_entity(ax, x, y, w, h, title, attrs):
    box = FancyBboxPatch(
        (x, y),
        w,
        h,
        boxstyle="round,pad=0.02,rounding_size=0.08",
        linewidth=1.2,
        edgecolor="#1f2937",
        facecolor="#f8fafc",
    )
    ax.add_patch(box)
    ax.text(
        x + w / 2,
        y + h - 0.35,
        title,
        ha="center",
        va="top",
        fontsize=9,
        fontweight="bold",
        color="#111827",
    )
    line_y = y + h - 0.65
    ax.plot([x + 0.08, x + w - 0.08], [line_y, line_y], color="#94a3b8", linewidth=0.8)
    for i, attr in enumerate(attrs):
        ax.text(
            x + 0.12,
            line_y - 0.28 - i * 0.28,
            attr,
            ha="left",
            va="top",
            fontsize=7.2,
            color="#334155",
            family="monospace",
        )


def connect(ax, x1, y1, x2, y2, label="", style="-|>"):
    arrow = FancyArrowPatch(
        (x1, y1),
        (x2, y2),
        arrowstyle=style,
        mutation_scale=12,
        linewidth=1.0,
        color="#475569",
        connectionstyle="arc3,rad=0.0",
    )
    ax.add_patch(arrow)
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        ax.text(mx, my + 0.12, label, ha="center", va="bottom", fontsize=7, color="#64748b")


def generate_er_diagram(path: Path) -> Path:
    """ER-диаграмма по lib/db/schema.ts (нотация Crow's Foot)."""
    fig, ax = plt.subplots(figsize=(16, 11))
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 11)
    ax.axis("off")

    # Сущности: (x, y, w, h, title, attrs)
    entities = {
        "users": (
            6.2,
            9.0,
            3.4,
            1.55,
            "users",
            ["PK id", "email (UQ)", "password_hash", "name", "role", "created_at"],
        ),
        "artist_profiles": (
            1.0,
            6.6,
            3.6,
            1.7,
            "artist_profiles",
            ["PK id", "FK user_id (UQ)", "pseudonym", "slug (UQ)", "bio", "photo_url", "city"],
        ),
        "submissions": (
            1.0,
            3.4,
            3.8,
            2.0,
            "submissions",
            [
                "PK id",
                "FK artist_profile_id",
                "status",
                "title, year, medium",
                "price, width_cm, height_cm",
                "FK artwork_id (nullable)",
                "provenance/condition JSON",
            ],
        ),
        "artworks": (
            6.0,
            4.8,
            4.0,
            2.35,
            "artworks",
            [
                "PK id",
                "slug (UQ), title, artist",
                "price, dimensions, category",
                "width_cm, height_cm, color",
                "subject, artwork_type",
                "FK artist_profile_id",
                "submission_id",
            ],
        ),
        "artwork_reports": (
            6.2,
            1.5,
            3.6,
            1.65,
            "artwork_reports",
            [
                "PK id",
                "FK artwork_id (UQ)",
                "provenance_json",
                "condition_json",
                "photos_json, canvas_json",
            ],
        ),
        "cart_items": (
            11.0,
            8.2,
            3.2,
            1.35,
            "cart_items",
            ["PK id", "FK user_id", "FK artwork_id", "quantity", "UQ(user_id, artwork_id)"],
        ),
        "favorites": (
            11.0,
            6.4,
            3.2,
            1.2,
            "favorites",
            ["FK user_id", "FK artwork_id", "created_at", "UQ(user_id, artwork_id)"],
        ),
        "orders": (
            11.0,
            4.5,
            3.4,
            1.55,
            "orders",
            ["PK id", "FK user_id", "status", "total", "delivery_name/phone/email", "delivery_address"],
        ),
        "order_items": (
            11.0,
            1.8,
            3.4,
            1.45,
            "order_items",
            ["PK id", "FK order_id", "FK artwork_id", "title", "price", "quantity"],
        ),
    }

    for spec in entities.values():
        draw_entity(ax, *spec)

    # Связи (from center-ish to center-ish, label = кардинальность)
    connect(ax, 6.2, 9.0, 2.8, 8.3, "1 : 0..1")  # users -> artist_profiles
    connect(ax, 7.9, 9.0, 7.8, 7.15, "1 : N")  # users -> artworks (через cart - indirect)
    connect(ax, 9.6, 9.5, 11.0, 8.9, "1 : N")  # users -> cart_items
    connect(ax, 9.6, 9.2, 11.0, 7.0, "1 : N")  # users -> favorites
    connect(ax, 9.6, 9.0, 11.0, 5.3, "1 : N")  # users -> orders
    connect(ax, 2.8, 6.6, 2.9, 5.4, "1 : N")  # artist_profiles -> submissions
    connect(ax, 4.6, 7.0, 6.0, 6.2, "1 : N")  # artist_profiles -> artworks
    connect(ax, 4.8, 4.2, 6.0, 5.2, "1 : 0..1")  # submissions -> artworks
    connect(ax, 8.0, 4.8, 8.0, 3.15, "1 : 0..1")  # artworks -> artwork_reports
    connect(ax, 10.0, 6.0, 11.0, 8.5, "1 : N")  # artworks -> cart_items
    connect(ax, 10.0, 5.8, 11.0, 6.8, "1 : N")  # artworks -> favorites
    connect(ax, 12.7, 4.5, 12.7, 3.25, "1 : N")  # orders -> order_items
    connect(ax, 10.0, 5.0, 11.0, 2.5, "1 : N")  # artworks -> order_items

    ax.text(
        8.0,
        10.55,
        "ER-диаграмма базы данных ARTRU Gallery (SQLite / Drizzle ORM)",
        ha="center",
        va="center",
        fontsize=13,
        fontweight="bold",
        color="#0f172a",
    )
    ax.text(
        8.0,
        0.35,
        "PK — первичный ключ; FK — внешний ключ; UQ — уникальное ограничение",
        ha="center",
        va="center",
        fontsize=8,
        color="#64748b",
    )

    path.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(path, dpi=180, bbox_inches="tight", facecolor="white")
    plt.close(fig)
    return path


def build_document() -> Document:
    doc = Document()
    style = doc.styles["Normal"]
    style.font.name = "Times New Roman"
    style.font.size = Pt(14)

    # Титульный блок (упрощённый — основной текст ВКР)
    t = doc.add_paragraph()
    t.alignment = WD_ALIGN_PARAGRAPH.CENTER
    r = t.add_run("ARTRU GALLERY\n")
    r.bold = True
    r.font.size = Pt(16)
    t.add_run(
        "Описание принципов работы веб-приложения\n"
        "онлайн-галереи современного искусства"
    ).font.size = Pt(14)

    doc.add_page_break()

    # Аннотация
    add_heading(doc, "Аннотация", 1)
    add_para(
        doc,
        "Документ описывает анализ, проектирование и реализацию веб-приложения "
        "ARTRU Gallery — онлайн-галереи современного искусства с каталогом работ, "
        "корзиной покупок, кабинетом художника, модерацией заявок, PDF-отчётами о "
        "происхождении и состоянии работ, а также виртуальной примерочной для дизайнеров. "
        "Стек: Next.js 15, React 19, TypeScript, Tailwind CSS 4, SQLite (libSQL), "
        "Drizzle ORM, NextAuth, FastAPI, OpenCV, Docker Compose.",
    )
    add_para(
        doc,
        "Цель документа — систематизировать принципы работы приложения, архитектуру, "
        "пользовательские сценарии и технические решения для сопровождения разработки, "
        "развёртывания и дальнейшего развития системы.",
    )

    add_heading(doc, "Annotation", 1)
    add_para(
        doc,
        "This document describes the ARTRU Gallery web application — an online "
        "contemporary art gallery with catalog search, e-commerce flow, artist cabinet, "
        "submission moderation, provenance PDF reports, and a designer fitting room. "
        "The stack includes Next.js, React, Drizzle ORM, SQLite, NextAuth, and a Python "
        "fitting microservice.",
    )

    doc.add_page_break()

    # Оглавление (ручное — Word обновит при открытии)
    add_heading(doc, "Оглавление", 1)
    toc = [
        "Введение",
        "1. Теоретические основы и анализ предметной области",
        "1.1. Онлайн-галереи как область применения веб-технологий",
        "1.2. Анализ существующих решений",
        "1.3. Требования к системе ARTRU Gallery",
        "1.4. Технологии разработки",
        "2. Проектирование и разработка",
        "2.1. Архитектура и стек технологий",
        "2.1.1. Клиентская архитектура",
        "2.1.2. Серверная архитектура и база данных",
        "2.1.2.1. ER-диаграмма сущностей",
        "2.1.3. Производительность и развёртывание",
        "2.2. Пользовательский интерфейс",
        "2.3. Взаимодействие через API",
        "2.4. Особенности реализации модулей",
        "2.5. Адаптивность и UX",
        "3. Тестирование и перспективы",
        "Заключение",
        "Список использованных источников",
    ]
    for line in toc:
        doc.add_paragraph(line)

    doc.add_page_break()

    # ВВЕДЕНИЕ
    add_heading(doc, "ВВЕДЕНИЕ", 1)
    add_para(
        doc,
        "Рынок онлайн-продажи произведений искусства и сопутствующих услуг (оценка, "
        "провенанс, визуализация в интерьере) активно развивается. Покупателю важны "
        "доверие к происхождению работы, прозрачность состояния холста и удобный "
        "цифровой каталог; художнику — простой канал подачи работ на экспертизу галереи.",
    )
    add_para(
        doc,
        "Проект ARTRU Gallery решает задачу объединения публичного каталога, "
        "электронной коммерции, кабинета художника и инструментов галереи (модерация, "
        "PDF-отчёты) в едином веб-приложении с отдельным сервисом виртуальной примерочной.",
    )
    add_para(doc, "Цель работы — разработать и описать работающую систему онлайн-галереи ARTRU с полным циклом: от заявки художника до покупки работы покупателем.", bold=False)
    add_para(doc, "Задачи исследования и разработки:", bold=True)
    for t in [
        "Проанализировать предметную область онлайн-галерей и сформулировать требования.",
        "Спроектировать архитектуру fullstack-приложения на Next.js.",
        "Реализовать каталог с поиском по параметрам (художник, название, размеры, цена, цвет, жанр, сюжет, тип).",
        "Реализовать кабинет художника: профиль, заявка с отчётом и фотофиксацией.",
        "Реализовать модерацию заявок и публикацию одобренных работ в каталог.",
        "Обеспечить скачивание PDF-отчёта о состоянии и провенансе на карточке товара.",
        "Интегрировать виртуальную примерочную (Python + OpenCV).",
        "Подготовить контейнеризацию (Docker Compose) для постоянной работы сервиса.",
    ]:
        add_bullet(doc, t)

    add_para(doc, "Объект исследования — веб-приложения онлайн-галерей и маркетплейсов искусства.", bold=False)
    add_para(doc, "Предмет исследования — процессы проектирования и реализации каталога, торговли, кабинета художника и примерочной в ARTRU Gallery.", bold=False)

    # Глава 1
    add_heading(doc, "1. ТЕОРЕТИЧЕСКИЕ ОСНОВЫ И АНАЛИЗ ПРЕДМЕТНОЙ ОБЛАСТИ", 1)

    add_heading(doc, "1.1. Онлайн-галереи как область применения веб-технологий", 2)
    add_para(
        doc,
        "Онлайн-галерея сочетает функции витрины (каталог, фильтры, карточка работы), "
        "CRM художника (заявки, статусы), экспертизы (отчёты, фото с разных сторон) и "
        "e-commerce (корзина, заказ). Высокая доля визуального контента требует оптимизации "
        "изображений; доверие покупателя — структурированных метаданных и PDF-документов.",
    )

    add_heading(doc, "1.2. Анализ существующих решений", 2)
    add_para(
        doc,
        "Анализируются подходы коммерческих площадок (Artfinder, Saatchi Art) и "
        "региональных галерей: каталог с фильтрами, карточка с provenance, корзина. "
        "Для ARTRU выделены практики: латинские URL работ, отчёт перед покупкой, "
        "отдельный API для тяжёлых операций (примерочная, генерация PDF).",
    )

    add_heading(doc, "1.3. Требования к системе ARTRU Gallery", 2)
    add_para(doc, "Функциональные требования:", bold=True)
    sections = [
        ("Каталог и поиск", "Отображение работ; фильтрация по художнику, названию, цене, размерам (см), цвету, жанру, сюжету, типу; карточка работы с описанием и тегами."),
        ("Покупатель", "Регистрация и вход; корзина; избранное; оформление заказа с доставкой; история заказов; скачивание PDF-отчёта."),
        ("Художник", "Регистрация кабинета; профиль (псевдоним, биография, фото); заявка на продажу с параметрами холста, провенансом, состоянием, 6 фотографиями; статусы: черновик, на рассмотрении, одобрено, отклонено."),
        ("Администратор", "Модерация заявок; одобрение создаёт запись в каталоге и отчёт для покупателей."),
        ("Дизайнер", "Загрузка макета интерьера; разметка стены (4 точки или CV); выбор картины; превью и финальная примерка; скачивание результата."),
    ]
    for title, desc in sections:
        add_bullet(doc, f"{title}: {desc}")

    add_para(doc, "Нефункциональные требования:", bold=True)
    for t in [
        "Производительность: SSR/динамический рендеринг каталога; оптимизация изображений Next/Image.",
        "Безопасность: хеширование паролей (bcrypt); JWT-сессии NextAuth; роли пользователей.",
        "Масштабируемость: Docker Compose; отдельный контейнер примерочной; тома для БД и загрузок.",
        "Доступность: адаптивная вёрстка; семантическая разметка.",
    ]:
        add_bullet(doc, t)

    add_heading(doc, "1.4. Технологии разработки", 2)
    tech = [
        ("Next.js 15", "App Router, Server Components, API Routes, standalone-сборка для Docker."),
        ("React 19", "Компонентный UI, клиентские формы (каталог, примерочная, заявки)."),
        ("TypeScript", "Типобезопасность схем Drizzle и API."),
        ("Drizzle ORM + SQLite (libSQL)", "Локальная БД data/artru.db; миграции drizzle-kit push."),
        ("NextAuth v5", "Credentials-провайдер; роли: customer, designer, artist, admin."),
        ("Tailwind CSS 4", "Стилизация в духе коммерческих галерей."),
        ("FastAPI + OpenCV", "Сервис примерочной на порту 8000; прокси /api/fitting/*."),
        ("PDFKit", "Генерация PDF-отчётов с кириллицей (шрифт Noto Sans)."),
        ("Docker + Caddy", "Продакшен: web, fitting, HTTPS по доменам artru.gallery и fitting.artru.gallery."),
    ]
    for name, desc in tech:
        add_bullet(doc, f"{name} — {desc}")

    # Глава 2
    add_heading(doc, "2. ПРОЕКТИРОВАНИЕ И РАЗРАБОТКА", 1)

    add_heading(doc, "2.1. Архитектура приложения и стек технологий", 2)
    add_para(
        doc,
        "Система построена по принципу fullstack-монорепозитория (Next.js) + "
        "микросервис примерочной (Python). Уровни: представление (React-компоненты), "
        "бизнес-логика (API Routes, lib/artist, lib/catalog), данные (SQLite), "
        "внешний CV-сервис (fitting).",
    )

    add_heading(doc, "2.1.1. Клиентская архитектура", 3)
    add_para(doc, "Структура app/ (маршруты):", bold=True)
    routes = [
        "/ — главная, CTA «Продать работу»",
        "/catalog — каталог и поиск (CatalogSearch)",
        "/artwork/[slug] — карточка работы, корзина, избранное, PDF",
        "/cart, /checkout, /orders, /favorites",
        "/login, /register",
        "/artist — кабинет; /artist/profile; /artist/submissions; /artist/submissions/new",
        "/admin/submissions — модерация",
        "/designer — примерочная (DesignerStudio)",
    ]
    for r in routes:
        add_bullet(doc, r)

    add_para(doc, "Ключевые компоненты components/:", bold=True)
    for c in [
        "ArtworkCard, ArtworkTags — карточка и теги со ссылками на фильтры",
        "CatalogSearch — форма GET-поиска по параметрам",
        "SubmissionForm — многошаговая заявка художника (multipart)",
        "DesignerStudio — canvas-разметка, превью, скачивание JPG",
        "DownloadReportButton — загрузка PDF через fetch+blob",
        "AdminReviewPanel — одобрение/отклонение заявок",
    ]:
        add_bullet(doc, c)

    add_heading(doc, "2.1.2. Серверная архитектура и база данных", 3)
    add_para(
        doc,
        "Данные хранятся в SQLite (файл data/artru.db) и описываются схемой Drizzle ORM "
        "в модуле lib/db/schema.ts. База охватывает учётные записи, профили художников, "
        "каталог работ, заявки на модерацию, отчёты о состоянии, корзину, избранное и заказы.",
    )

    add_heading(doc, "2.1.2.1. ER-диаграмма сущностей", 4)
    add_para(
        doc,
        "На рисунке 1 представлена ER-диаграмма (Entity-Relationship) в нотации «воронья лапка» "
        "(Crow's Foot). Прямоугольники — сущности (таблицы), стрелки — связи с указанием "
        "кардинальности (1 : N, 1 : 0..1).",
    )
    doc.add_picture(str(ER_DIAGRAM), width=Inches(6.5))
    add_figure_caption(doc, "Рисунок 1 — ER-диаграмма базы данных ARTRU Gallery")

    add_para(doc, "Описание сущностей и связей:", bold=True)
    er_rows = [
        ("users", "Пользователь системы. Поля: id (PK), email (уникальный), password_hash, name, role (customer | designer | artist | admin), created_at."),
        ("artist_profiles", "Профиль художника. Связь 1:0..1 с users (user_id UNIQUE, CASCADE). Поля: pseudonym, slug, bio, photo_url, city."),
        ("submissions", "Заявка художника на продажу. Связь N:1 с artist_profiles; опционально N:0..1 с artworks после одобрения. Статусы: draft, pending, approved, rejected."),
        ("artworks", "Работа в публичном каталоге. Связь N:1 с artist_profiles; опциональная ссылка submission_id. Содержит метаданные для поиска: category (жанр), color, subject, artwork_type, width_cm, height_cm."),
        ("artwork_reports", "PDF-отчёт о работе. Связь 1:0..1 с artworks (artwork_id UNIQUE, CASCADE). JSON-поля: provenance, condition, photos, canvas."),
        ("cart_items", "Позиция корзины. Связь N:1 с users и N:1 с artworks. Уникальная пара (user_id, artwork_id)."),
        ("favorites", "Избранное. Составной ключ (user_id, artwork_id), связи N:1 с users и artworks."),
        ("orders", "Заказ покупателя. Связь N:1 с users. Поля доставки и status (pending → delivered)."),
        ("order_items", "Строка заказа (снимок title/price на момент покупки). Связь N:1 с orders и N:1 с artworks."),
    ]
    for name, desc in er_rows:
        add_bullet(doc, f"{name}: {desc}")

    add_para(doc, "Ключевые связи между сущностями:", bold=True)
    for rel in [
        "users ──1:0..1── artist_profiles — один пользователь может иметь не более одного профиля художника.",
        "artist_profiles ──1:N── submissions — художник подаёт множество заявок.",
        "artist_profiles ──1:N── artworks — одобренные работы привязаны к профилю.",
        "submissions ──0..1:1── artworks — при одобрении создаётся запись каталога и связывается с заявкой.",
        "artworks ──1:0..1── artwork_reports — у каждой работы не более одного отчёта.",
        "users ──1:N── cart_items / favorites / orders — покупательские сценарии.",
        "orders ──1:N── order_items ──N:1── artworks — состав заказа.",
    ]:
        add_bullet(doc, rel)

    add_para(
        doc,
        "Принцип одобрения (lib/artist/service.ts → approveSubmission): при статусе "
        "approved создаётся artwork + artwork_reports, обновляется submission (artwork_id), "
        "синхронизируется backend/data/artworks.json для примерочной.",
    )

    add_para(doc, "Основные API (app/api/):", bold=True)
    apis = [
        "GET/POST /api/artworks — каталог для примерочной",
        "GET /api/artworks/[slug]/report — PDF-отчёт",
        "POST /api/artist/submissions — заявка (FormData)",
        "PATCH /api/artist/submissions/[id] — submit / approve / reject",
        "POST /api/cart, /api/favorites, POST /api/orders",
        "Proxy /api/fitting/* → FastAPI :8000",
    ]
    for a in apis:
        add_bullet(doc, a)

    add_heading(doc, "2.1.3. Производительность и развёртывание", 3)
    add_para(
        doc,
        "next.config.ts: output standalone, serverExternalPackages (libsql, pdfkit). "
        "Docker Compose: сервисы web, fitting, caddy; тома artru-data, artru-uploads. "
        "Домены: artru.gallery (фронт), fitting.artru.gallery (API примерочной). "
        "Переменные: DATABASE_URL, AUTH_SECRET, NEXTAUTH_URL, GALLERY_API_URL, FITTING_API_URL.",
    )

    add_heading(doc, "2.2. Проектирование и разработка интерфейса", 2)

    add_heading(doc, "2.2.1. Главная страница и каталог", 3)
    add_para(
        doc,
        "Главная страница содержит hero-блок, CTA для художников и блок «О галерее». "
        "Каталог выводит сетку ArtworkCard и форму CatalogSearch. Фильтры передаются "
        "через query-параметры (artist, title, priceMin/Max, widthMin/Max, genre, color, "
        "subject, type). Логика фильтрации — lib/catalog/search.ts.",
    )

    add_heading(doc, "2.2.2. Карточка работы и PDF-отчёт", 3)
    add_para(
        doc,
        "Страница /artwork/[slug] загружает работу через getArtworkBySlugParam (поддержка "
        "percent-encoded slug). Отображаются теги ArtworkTags, кнопки корзины и избранного, "
        "DownloadReportButton формирует PDF на лету (generateArtworkReportPdf).",
    )

    add_heading(doc, "2.2.3. Кабинет художника и заявка", 3)
    add_para(
        doc,
        "Художник заполняет профиль (мин. 20 символов bio), затем SubmissionForm: "
        "описание работы, жанр/тип/сюжет/цвет, параметры холста, провенанс, состояние, "
        "6 фото (лицо, оборот, торцы, детали, УФ). Отправка → status pending → модератор "
        "в /admin/submissions.",
    )

    add_heading(doc, "2.2.4. Виртуальная примерочная", 3)
    add_para(
        doc,
        "DesignerStudio: POST /api/fitting/scenes (загрузка макета), PUT wall_quad, "
        "POST fit/preview с artwork_id и image_url, POST fit — финальный рендер. "
        "Каталог картин для Python подгружается с GALLERY_API_URL/api/artworks.",
    )

    add_heading(doc, "2.3. Взаимодействие с серверной частью через API", 2)
    add_para(
        doc,
        "Клиентские компоненты используют fetch к собственным API Routes. Серверные "
        "страницы каталога и artwork читают БД напрямую через Drizzle. Авторизация — "
        "сессия NextAuth; проверка ролей в lib/session.ts (requireArtist, requireAdmin).",
    )

    add_heading(doc, "2.4. Особенности реализации модулей", 2)
    modules = [
        ("Поиск", "parseCatalogFilters + filterArtworks; справочники GENRES, COLORS, SUBJECTS, ARTWORK_TYPES в taxonomy.ts"),
        ("Slug", "slugify с транслитерацией; normalizeSlugParam для кириллических URL"),
        ("Загрузки", "saveUpload → public/uploads/"),
        ("PDF", "pdfkit + Noto Sans; разделы: состояние, холст, провенанс, фото"),
        ("Примерочная", "fit_artwork_on_scene — перспективное преобразование OpenCV"),
    ]
    for name, desc in modules:
        add_bullet(doc, f"{name}: {desc}")

    add_heading(doc, "2.5. Адаптивность, удобство использования и UX", 2)
    add_para(
        doc,
        "Tailwind breakpoints; сетка каталога 1–4 колонки; sticky-шапка; сообщения "
        "об ошибках API (detail/error); индикатор доступности примерочной на /designer.",
    )

    # Глава 3
    add_heading(doc, "3. ТЕСТИРОВАНИЕ И ПЕРСПЕКТИВЫ", 1)
    add_heading(doc, "3.1. Тестирование", 2)
    add_para(
        doc,
        "Рекомендуется: ручное тестирование сценариев покупателя, художника, админа; "
        "проверка npm run build; проверка docker compose up; тест PDF и примерочной при "
        "запущенном npm run fitting.",
    )
    add_heading(doc, "3.2. Перспективы развития", 2)
    for t in [
        "Онлайн-оплата (Stripe/ЮKassa)",
        "Полнотекстовый поиск (FTS5)",
        "Уведомления художнику о статусе заявки",
        "Расширенная аналитика для админа",
        "CDN для изображений",
    ]:
        add_bullet(doc, t)

    add_heading(doc, "ЗАКЛЮЧЕНИЕ", 1)
    add_para(
        doc,
        "ARTRU Gallery — fullstack-веб-приложение, реализующее цикл от подачи работы "
        "художником до покупки с PDF-отчётом и виртуальной примеркой. Архитектура "
        "модульна, развёртывание документировано в Docker Compose и deploy/DNS.md. "
        "Документ может использоваться как описание принципов работы при сопровождении "
        "и развитии проекта.",
    )

    add_heading(doc, "СПИСОК ИСПОЛЬЗОВАННЫХ ИСТОЧНИКОВ", 1)
    refs = [
        "Документация Next.js — https://nextjs.org/docs",
        "Документация Drizzle ORM — https://orm.drizzle.team",
        "Документация NextAuth — https://authjs.dev",
        "Документация FastAPI — https://fastapi.tiangolo.com",
        "OpenCV — https://docs.opencv.org",
        "Tailwind CSS — https://tailwindcss.com/docs",
        "PDFKit — https://pdfkit.org",
        "Docker Compose — https://docs.docker.com/compose/",
    ]
    for i, ref in enumerate(refs, 1):
        doc.add_paragraph(f"{i}. {ref}")

    return doc


def main():
    OUT.parent.mkdir(parents=True, exist_ok=True)
    generate_er_diagram(ER_DIAGRAM)
    print(f"Saved ER diagram: {ER_DIAGRAM}")
    doc = build_document()
    try:
        doc.save(OUT)
        print(f"Saved: {OUT}")
    except PermissionError:
        doc.save(OUT_FALLBACK)
        print(f"Saved (original file locked): {OUT_FALLBACK}")


if __name__ == "__main__":
    main()
