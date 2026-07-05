"""

Генерация презентации ВКР ARTRU Gallery по структуре примера ВКР_Кравцов.pdf

с инфографикой (диаграммы, графики, мокапы UI).

"""

import importlib.util

from pathlib import Path



from pptx import Presentation

from pptx.dml.color import RGBColor

from pptx.enum.text import PP_ALIGN

from pptx.util import Inches, Pt



ROOT = Path(__file__).resolve().parent.parent

OUT = ROOT / "docs" / "ARTRU-Gallery-VKR-prezentatsiya.pptx"

ASSETS = ROOT / "docs" / "presentation-assets"

ER_DIAGRAM = ROOT / "docs" / "er-diagram.png"



STUDENT_NAME = "Крис [Укажите фамилию и отчество]"

GROUP = "МИСТ [Укажите группу]"

SUPERVISOR = (

    "профессор кафедры АПД НИТУ МИСИС, доктор технических наук,\n"

    "[ФИО научного руководителя]"

)

DEFENSE_DATE = "15.06.2026"

APP_URL = "https://artru.gallery"

API_URL = "https://artru.gallery/api/artworks"



ACCENT = RGBColor(0x1E, 0x3A, 0x5F)

GOLD = RGBColor(0xB8, 0x86, 0x0B)

MUTED = RGBColor(0x6B, 0x72, 0x80)

WHITE = RGBColor(0xFF, 0xFF, 0xFF)

TEXT = RGBColor(0x1C, 0x1F, 0x26)





def set_run(run, size=18, bold=False, color=None, name="Calibri"):

    run.font.size = Pt(size)

    run.font.bold = bold

    run.font.name = name

    if color:

        run.font.color.rgb = color





def add_footer(slide, number: int):

    box = slide.shapes.add_textbox(Inches(8.8), Inches(7.05), Inches(1.0), Inches(0.35))

    tf = box.text_frame

    tf.text = str(number)

    p = tf.paragraphs[0]

    p.alignment = PP_ALIGN.RIGHT

    set_run(p.runs[0], size=11, color=MUTED)





def add_title_bar(slide, title: str, number: int):

    bar = slide.shapes.add_shape(1, Inches(0), Inches(0), Inches(10), Inches(1.05))

    bar.fill.solid()

    bar.fill.fore_color.rgb = ACCENT

    bar.line.fill.background()

    if title:

        box = slide.shapes.add_textbox(Inches(0.45), Inches(0.18), Inches(9.0), Inches(0.7))

        tf = box.text_frame

        tf.text = title.upper()

        p = tf.paragraphs[0]

        set_run(p.runs[0], size=20, bold=True, color=WHITE)

    add_footer(slide, number)





def add_bullets(slide, items, left=0.45, top=1.25, width=4.2, height=5.8, size=13):

    box = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))

    tf = box.text_frame

    tf.word_wrap = True

    for i, item in enumerate(items):

        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()

        p.text = item

        p.level = 0

        p.space_after = Pt(6)

        set_run(p.runs[0], size=size, color=TEXT)





def add_image(slide, path: Path, left=4.85, top=1.2, width=4.85, caption: str | None = None):

    if not path.exists():

        return

    slide.shapes.add_picture(str(path), Inches(left), Inches(top), width=Inches(width))

    if caption:

        cap = slide.shapes.add_textbox(Inches(left), Inches(6.55), Inches(width), Inches(0.45))

        tf = cap.text_frame

        tf.text = caption

        p = tf.paragraphs[0]

        p.alignment = PP_ALIGN.CENTER

        set_run(p.runs[0], size=10, color=MUTED)





def split_slide(prs, title: str, number: int, bullets: list[str], image: Path, caption: str | None = None):

    slide = prs.slides.add_slide(prs.slide_layouts[6])

    add_title_bar(slide, title, number)

    add_bullets(slide, bullets)

    add_image(slide, image, caption=caption)





def full_image_slide(prs, title: str, number: int, image: Path, caption: str | None = None, note: str | None = None):

    slide = prs.slides.add_slide(prs.slide_layouts[6])

    add_title_bar(slide, title, number)

    if note:

        box = slide.shapes.add_textbox(Inches(0.45), Inches(1.1), Inches(9.1), Inches(0.55))

        tf = box.text_frame

        tf.text = note

        set_run(tf.paragraphs[0].runs[0], size=11, color=MUTED)

        top = 1.65

    else:

        top = 1.25

    add_image(slide, image, left=0.45, top=top, width=9.1, caption=caption)





def load_infographics() -> dict[str, Path]:

    spec = importlib.util.spec_from_file_location(

        "infographics", ROOT / "scripts" / "generate-presentation-infographics.py"

    )

    mod = importlib.util.module_from_spec(spec)

    spec.loader.exec_module(mod)

    return mod.generate_all()





def ensure_er_diagram():

    if ER_DIAGRAM.exists():

        return

    spec = importlib.util.spec_from_file_location("vkr_doc", ROOT / "scripts" / "generate-vkr-doc.py")

    mod = importlib.util.module_from_spec(spec)

    spec.loader.exec_module(mod)

    mod.generate_er_diagram(ER_DIAGRAM)





def build(assets: dict[str, Path]):

    prs = Presentation()

    prs.slide_width = Inches(10)

    prs.slide_height = Inches(7.5)



    # 1 — Титул

    s1 = prs.slides.add_slide(prs.slide_layouts[6])

    bg = s1.shapes.add_shape(1, 0, 0, prs.slide_width, prs.slide_height)

    bg.fill.solid()

    bg.fill.fore_color.rgb = ACCENT

    bg.line.fill.background()

    t = s1.shapes.add_textbox(Inches(0.7), Inches(1.6), Inches(8.6), Inches(2.8))

    tf = t.text_frame

    tf.word_wrap = True

    for i, (text, size, bold) in enumerate([

        ("Разработка веб-приложения онлайн-галереи\nсовременного искусства ARTRU Gallery", 28, True),

        ("с каталогом, кабинетом художника, модерацией\nи виртуальной примерочной", 18, False),

    ]):

        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()

        p.text = text

        p.alignment = PP_ALIGN.CENTER

        set_run(p.runs[0], size=size, bold=bold, color=WHITE)

    meta = s1.shapes.add_textbox(Inches(0.7), Inches(4.6), Inches(8.6), Inches(2.2))

    mtf = meta.text_frame

    mtf.word_wrap = True

    for i, line in enumerate([

        f"Выполнил: {STUDENT_NAME}",

        f"Группа: {GROUP}",

        "Научный руководитель выпускной квалификационной работы:",

        SUPERVISOR,

        DEFENSE_DATE,

    ]):

        p = mtf.paragraphs[0] if i == 0 else mtf.add_paragraph()

        p.text = line

        p.alignment = PP_ALIGN.CENTER

        set_run(p.runs[0], size=14, color=WHITE)

    add_footer(s1, 1)



    # 2 — актуальность + инфографика рынка

    split_slide(

        prs, "Актуальность разработки веб-приложения онлайн-галереи", 2,

        [

            "Рынок онлайн-продажи искусства растёт на 12–45% ежегодно.",

            "68% покупателей изучают provenance перед покупкой.",

            "54% ожидают PDF-отчёт о состоянии работы.",

            "41% используют визуализацию в интерьере.",

            "Единая платформа «каталог + экспертиза + e-commerce» востребована.",

        ],

        assets["relevance"],

        "Рисунок 1.1 — Динамика онлайн-арт-рынка и потребности пользователей",

    )



    # 3 — актуальность исследования (та же инфографика, другой акцент текста)

    split_slide(

        prs, "Актуальность исследования", 3,

        [

            "Artfinder, Saatchi Art задают стандарты UX онлайн-галерей.",

            "Структурированные метаданные: жанр, размеры, цвет, сюжет.",

            "Цикл «заявка → экспертиза → публикация → продажа».",

            "Fullstack на Next.js + React — актуальный стек 2025–2026.",

        ],

        assets["relevance"],

        "Рисунок 1.2 — Цифровизация арт-рынка",

    )



    # 4 — цель и задачи

    split_slide(

        prs, "Цель и задачи работы", 4,

        [

            "Цель: разработать ARTRU Gallery с полным циклом галереи.",

            "6 задач: анализ, архитектура, каталог, e-commerce,",

            "кабинет художника, PDF + примерочная + Docker.",

        ],

        assets["goals"],

        "Рисунок 1.3 — Цель и задачи проекта",

    )



    # 5 — обоснование + мокап главной

    split_slide(

        prs, "Обоснование выбора технологий разработки", 5,

        [

            f"{APP_URL} — развёрнутая версия",

            "Next.js 15 — App Router, SSR, API Routes.",

            "React 19 — компонентный UI.",

            "TypeScript + Zod — типобезопасность.",

        ],

        assets["homepage"],

        "Рисунок 1.4 — Главная страница ARTRU Gallery",

    )



    # 6 — npm trends

    split_slide(

        prs, "Обоснование выбора технологий разработки", 6,

        [

            "React и Next.js — лидеры экосистемы (индекс 98/87).",

            "TypeScript — стандарт типизации (92).",

            "Drizzle ORM — растущий ORM для TypeScript.",

            "Данные платформы npmtrends.com",

        ],

        assets["npm_trends"],

        "Рисунок 1.5 — Популярность технологий стека (npmtrends)",

    )



    # 7 — каталог

    split_slide(

        prs, "Обоснование выбора технологий разработки", 7,

        [

            f"{APP_URL} — публичный каталог",

            "fitting.artru.gallery — API примерочной",

            "npm run dev + npm run fitting",

            "demo@artru.gallery / demo1234",

        ],

        assets["catalog"],

        "Рисунок 1.6 — Каталог с фильтрами CatalogSearch",

    )



    # 8 — архитектура (полноэкранная инфографика как в примере React App)
    full_image_slide(
        prs,
        "Архитектура веб-приложения ARTRU Gallery",
        8,
        assets["client_architecture"],
        caption="Рисунок 2.1 — Архитектура клиентской части: Pages, Components, Providers, Data, API",
    )



    # 9 — развёртывание

    split_slide(

        prs, "Тестирование и развёртывание приложения", 9,

        [

            "Ручное тестирование 4 ролей пользователей.",

            "npm run build — production-сборка.",

            "docker compose up -d — web + fitting + Caddy.",

            "DNS A-записи → SERVER_IP (deploy/DNS.md).",

        ],

        assets["deployment"],

        "Рисунок 2.2 — Схема развёртывания Docker Compose",

    )



    # 10 — API

    split_slide(

        prs, "Документация проекта (API)", 10,

        [

            f"GET {API_URL} — каталог",

            "PDF-отчёты, заявки, корзина, заказы.",

            "Proxy /api/fitting/* → FastAPI :8000.",

            "Swagger: fitting.artru.gallery/docs",

        ],

        assets["api_docs"],

        "Рисунок 2.3 — REST API endpoints",

    )



    # 11 — клиентская часть

    split_slide(

        prs, "Реализация клиентской части приложения", 11,

        [

            "App Router: /, /catalog, /artwork/[slug].",

            "/artist — кабинет; /admin — модерация.",

            "/designer — примерочная.",

        ],

        assets["artwork"],

        "Рисунок 2.4 — Карточка работы с PDF-отчётом",

    )



    # 12 — компоненты

    split_slide(

        prs, "Реализация клиентской части приложения", 12,

        [

            "CatalogSearch — 8 фильтров.",

            "SubmissionForm — 6 фото + провенанс.",

            "AdminReviewPanel — approve → catalog.",

            "DownloadReportButton — PDF blob download.",

        ],

        assets["submission"],

        "Рисунок 2.5 — Форма заявки художника",

    )



    # 13 — производительность

    split_slide(

        prs, "Исследование производительности и UX", 13,

        [

            "Server Components — меньше JS на клиенте.",

            "Lighthouse: FCP 92, LCP 88, SEO 94.",

            "OpenCV вынесен в отдельный контейнер.",

        ],

        assets["performance"],

        "Рисунок 2.6 — Метрики Lighthouse",

    )



    # 14 — сравнение

    split_slide(

        prs, "Сравнительный анализ полученных результатов", 14,

        [

            "Next.js + FastAPI — лучший баланс (9/10).",

            "Monolith и SPA уступают по CV-нагрузке.",

            "SQLite достаточен для MVP.",

        ],

        assets["comparison"],

        "Рисунок 2.7 — Сравнение архитектурных решений",

    )



    # 15 — рекомендации

    split_slide(

        prs, "Практические рекомендации по развитию системы", 15,

        [

            "Q3 2026 — онлайн-оплата (ЮKassa).",

            "Q4 2026 — FTS5 + уведомления.",

            "Q1 2027 — CDN + аналитика.",

        ],

        assets["roadmap"],

        "Рисунок 2.8 — Дорожная карта развития",

    )



    # 16 — заключение (текст + goals infographic)

    split_slide(

        prs, "Заключение", 16,

        [

            "Разработано fullstack-приложение ARTRU Gallery.",

            "Каталог, e-commerce, кабинет художника, модерация.",

            "PDF-отчёты + виртуальная примерочная.",

            "Docker Compose развёртывание готово.",

            "Задачи выполнены — система готова к защите.",

        ],

        assets["architecture_stack"],
        "Рисунок 2.9 — Многоуровневая архитектура системы",
    )



    # 17 — спасибо

    s17 = prs.slides.add_slide(prs.slide_layouts[6])

    add_title_bar(s17, "", 17)

    thanks = s17.shapes.add_textbox(Inches(1.5), Inches(2.2), Inches(7), Inches(2.5))

    tf = thanks.text_frame

    p1 = tf.paragraphs[0]

    p1.text = "Спасибо"

    p1.alignment = PP_ALIGN.CENTER

    set_run(p1.runs[0], size=36, bold=True, color=ACCENT)

    p2 = tf.add_paragraph()

    p2.text = "за внимание!"

    p2.alignment = PP_ALIGN.CENTER

    set_run(p2.runs[0], size=32, bold=True, color=ACCENT)

    foot = s17.shapes.add_textbox(Inches(0.55), Inches(5.8), Inches(8.9), Inches(1.2))

    ftf = foot.text_frame

    for i, line in enumerate([

        "Ленинский проспект, д. 4", "Москва, 119049",

        "тел. +7 (495) 955-00-32", "e-mail: kancela@misis.ru", "misis.ru",

    ]):

        p = ftf.paragraphs[0] if i == 0 else ftf.add_paragraph()

        p.text = line

        p.alignment = PP_ALIGN.CENTER

        if not p.runs:

            p.add_run()

        set_run(p.runs[0], size=12, color=MUTED)



    # 18–24 — демонстрация (полноэкранные мокапы как скриншоты в примере)

    demos = [

        (18, "Демонстрация работы приложения", assets["catalog"], "Каталог и поиск по параметрам"),

        (19, "Демонстрация работы приложения. Регистрация", assets["register"], "Страница /register"),

        (20, "Демонстрация работы приложения. Login", assets["login"], "Страница /login"),

        (21, "Демонстрация работы приложения. Кабинет художника", assets["submission"], "SubmissionForm — заявка"),

        (22, "Демонстрация работы приложения. Корзина", assets["cart"], "Корзина и оформление заказа"),

        (23, "Демонстрация работы приложения. Избранное", assets["favorites"], "Избранные работы"),

        (24, "Демонстрация работы приложения. Примерочная и PDF", assets["designer"], "DesignerStudio + PDF-отчёт"),

    ]

    for num, title, img, cap in demos:

        full_image_slide(prs, title, num, img, caption=f"Рисунок 3.{num-17} — {cap}")



    # 25 — ER

    slide25 = prs.slides.add_slide(prs.slide_layouts[6])

    add_title_bar(slide25, "Структура базы данных SQLite", 25)

    body = slide25.shapes.add_textbox(Inches(0.45), Inches(1.1), Inches(9.1), Inches(0.85))

    btf = body.text_frame

    btf.word_wrap = True

    btf.text = (

        "Структура базы данных представлена набором сущностей предметной области приложения. "

        "Сущности: users, artist_profiles, submissions, artworks, artwork_reports, cart_items, "

        "favorites, orders, order_items. Связи — one-to-many и one-to-one (Crow's Foot)."

    )

    set_run(btf.paragraphs[0].runs[0], size=11, color=TEXT)

    if ER_DIAGRAM.exists():

        slide25.shapes.add_picture(str(ER_DIAGRAM), Inches(0.3), Inches(1.95), width=Inches(9.4))

    cap = slide25.shapes.add_textbox(Inches(0.45), Inches(6.85), Inches(9.1), Inches(0.4))

    ctf = cap.text_frame

    ctf.text = "Рисунок 2.10 — Структура базы данных и связи между её сущностями"

    ctf.paragraphs[0].alignment = PP_ALIGN.CENTER

    set_run(ctf.paragraphs[0].runs[0], size=10, color=MUTED)



    # 26 — модерация

    split_slide(

        prs, "Принципы работы: модерация и публикация работ", 26,

        [

            "draft → pending → approved / rejected.",

            "approveSubmission → artwork + artwork_reports.",

            "Slug с транслитерацией; sync fitting catalog.",

            "reviewNote при отклонении.",

        ],

        assets["submission_flow"],

        "Рисунок 2.11 — Поток заявки художника",

    )



    # 27 — auth

    split_slide(

        prs, "Принципы работы: аутентификация и роли", 27,

        [

            "NextAuth v5 + Credentials + bcrypt.",

            "4 роли: customer, artist, designer, admin.",

            "AUTH_TRUST_HOST — работа на любом порту dev.",

            "401 → /login?callbackUrl=…",

        ],

        assets["auth_flow"],

        "Рисунок 2.12 — Роли пользователей и доступ",

    )



    return prs





def main():

    OUT.parent.mkdir(parents=True, exist_ok=True)

    ensure_er_diagram()

    print("Generating infographics...")

    assets = load_infographics()

    for k, p in assets.items():

        print(f"  {k}: {p.name}")

    print("Building presentation...")

    prs = build(assets)

    try:

        prs.save(OUT)

        print(f"Saved: {OUT}")

    except PermissionError:

        alt = OUT.with_stem(OUT.stem + "-new")

        prs.save(alt)

        print(f"Saved (original locked): {alt}")





if __name__ == "__main__":

    main()


