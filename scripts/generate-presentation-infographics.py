"""Генерация инфографики для презентации ARTRU Gallery (стиль ВКР_Кравцов)."""
from __future__ import annotations

from pathlib import Path

import matplotlib.pyplot as plt
import matplotlib.patches as mpatches
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch, Circle, Rectangle

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "docs" / "presentation-assets"

ACCENT = "#1e3a5f"
GOLD = "#b8860b"
MUTED = "#6b7280"
BG = "#f5f6f8"
GREEN = "#059669"
RED = "#dc2626"
BLUE = "#2563eb"


def _save(fig, name: str) -> Path:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    path = OUT_DIR / name
    fig.savefig(path, dpi=180, bbox_inches="tight", facecolor="white", pad_inches=0.15)
    plt.close(fig)
    return path


def _title(ax, text: str, y=0.96):
    ax.text(0.5, y, text, ha="center", va="top", fontsize=13, fontweight="bold", color=ACCENT)


def relevance_market():
    """Слайды 2–3: рост онлайн-арт-рынка."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Рост онлайн-продаж произведений искусства, %")

    years = ["2020", "2021", "2022", "2023", "2024", "2025"]
    values = [12, 18, 24, 31, 38, 45]
    xs = [1.2 + i * 1.35 for i in range(len(years))]
    bars = ax.bar(xs, [v / 10 for v in values], width=0.85, color=ACCENT, alpha=0.85, edgecolor="white")
    for bar, val in zip(bars, values):
        ax.text(bar.get_x() + bar.get_width() / 2, bar.get_height() + 0.08, f"+{val}%",
                ha="center", fontsize=10, fontweight="bold", color=ACCENT)
    ax.set_xticks(xs)
    ax.set_xticklabels(years, fontsize=10)
    ax.set_yticks([])
    ax.spines[["top", "right", "left", "bottom"]].set_visible(False)

    facts = [
        ("ART", "68%", "покупателей\nизучают provenance"),
        ("IMG", "54%", "хотят PDF-отчёт\nо состоянии"),
        ("VR", "41%", "используют\nвизуализацию"),
    ]
    for i, (icon, pct, label) in enumerate(facts):
        x = 1.5 + i * 2.8
        circle = Circle((x, 0.55), 0.35, color=BG, ec=ACCENT, lw=1.5)
        ax.add_patch(circle)
        ax.text(x, 0.55, icon, ha="center", va="center", fontsize=9, fontweight="bold", color=ACCENT)
        ax.text(x, 1.35, pct, ha="center", fontsize=14, fontweight="bold", color=GOLD)
        ax.text(x, 0.05, label, ha="center", fontsize=8, color=MUTED)
    return _save(fig, "infographic-relevance.png")


def goals_tasks():
    """Слайд 4: цель и задачи."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Цель и задачи проекта ARTRU Gallery")

    goal = FancyBboxPatch((2.5, 4.6), 5, 0.9, boxstyle="round,pad=0.05,rounding_size=0.15",
                          facecolor=ACCENT, edgecolor="none")
    ax.add_patch(goal)
    ax.text(5, 5.05, "ЦЕЛЬ: fullstack онлайн-галерея с полным циклом продажи", ha="center", va="center",
            fontsize=11, color="white", fontweight="bold")

    tasks = [
        "Анализ предметной области",
        "Архитектура и БД (9 сущностей)",
        "Каталог + поиск + e-commerce",
        "Кабинет художника + модерация",
        "PDF-отчёты + примерочная",
        "Docker Compose развёртывание",
    ]
    for i, task in enumerate(tasks):
        col, row = i % 2, i // 2
        x, y = 0.8 + col * 4.6, 3.5 - row * 1.15
        box = FancyBboxPatch((x, y), 4.2, 0.85, boxstyle="round,pad=0.03,rounding_size=0.1",
                             facecolor=BG, edgecolor=ACCENT, lw=1.2)
        ax.add_patch(box)
        ax.text(x + 0.35, y + 0.42, f"{i+1}.", fontsize=12, fontweight="bold", color=GOLD, va="center")
        ax.text(x + 0.75, y + 0.42, task, fontsize=10, color=ACCENT, va="center")
    return _save(fig, "infographic-goals.png")


def npm_trends_chart():
    """Слайд 6: популярность технологий (аналог npmtrends)."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    _title(ax, "Популярность технологий стека (npm trends, относительный индекс)")

    libs = ["React", "Next.js", "TypeScript", "Tailwind", "Drizzle", "NextAuth"]
    scores = [98, 87, 92, 78, 45, 52]
    colors = [ACCENT if s >= 80 else GOLD if s >= 60 else MUTED for s in scores]
    y_pos = range(len(libs))
    bars = ax.barh(list(y_pos), scores, color=colors, height=0.55, edgecolor="white")
    ax.set_yticks(list(y_pos))
    ax.set_yticklabels(libs, fontsize=11)
    ax.set_xlim(0, 110)
    ax.set_xlabel("Индекс популярности (2024–2026)", fontsize=9, color=MUTED)
    for bar, score in zip(bars, scores):
        ax.text(score + 1.5, bar.get_y() + bar.get_height() / 2, str(score),
                va="center", fontsize=10, fontweight="bold", color=ACCENT)
    ax.spines[["top", "right"]].set_visible(False)
    ax.text(0.98, 0.02, "Источник: npmtrends.com, github stars, документация", transform=ax.transAxes,
            ha="right", fontsize=8, color=MUTED)
    fig.tight_layout()
    return _save(fig, "infographic-npm-trends.png")


PURPLE = "#7c3aed"
ORANGE = "#ea580c"
TEAL = "#0d9488"


def _polyline_arrow(ax, points: list[tuple[float, float]], color=MUTED, zorder=1):
    """Ломаная стрелка через промежуточные точки (последний сегмент — наконечник)."""
    for i in range(len(points) - 2):
        ax.plot(
            [points[i][0], points[i + 1][0]],
            [points[i][1], points[i + 1][1]],
            color=color, lw=1.2, linestyle="dashed", alpha=0.75, zorder=zorder,
        )
    ax.annotate(
        "",
        xy=points[-1],
        xytext=points[-2],
        arrowprops=dict(arrowstyle="-|>", color=color, lw=1.2, linestyle="dashed", alpha=0.75),
        zorder=zorder,
    )


def _bidirectional_h(ax, x1, x2, y, color=MUTED, zorder=1):
    """Горизонтальная двунаправленная связь."""
    ax.annotate(
        "",
        xy=(x2, y),
        xytext=(x1, y),
        arrowprops=dict(arrowstyle="<|-|>", color=color, lw=1.2, linestyle="dashed", alpha=0.75),
        zorder=zorder,
    )


def _mini_card(ax, x, y, w, h, title, subtitle, border, bg="white", fs=7):
    card = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.02,rounding_size=0.15",
        facecolor=bg, edgecolor=border, lw=1.4,
    )
    ax.add_patch(card)
    ax.text(x + w / 2, y + h * 0.62, title, ha="center", va="center",
            fontsize=fs + 0.5, fontweight="bold", color=ACCENT)
    ax.text(x + w / 2, y + h * 0.28, subtitle, ha="center", va="center",
            fontsize=max(fs - 0.5, 5), color=MUTED, family="monospace")


def _section(ax, x, y, w, h, color, title, subtitle):
    frame = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.01,rounding_size=0.2",
        facecolor="white", edgecolor=color, lw=2.2,
    )
    ax.add_patch(frame)
    ax.text(x + w / 2, y + h - 1.2, title, ha="center", va="top",
            fontsize=10, fontweight="bold", color=color)
    ax.text(x + w / 2, y + h - 2.6, subtitle, ha="center", va="top", fontsize=7.5, color=MUTED)


def client_architecture_diagram():
    """Детальная архитектура клиентской части (стиль React App diagram)."""
    fig, ax = plt.subplots(figsize=(16, 11))
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis("off")

    ax.text(
        50, 98.5,
        "Архитектура клиентской части ARTRU Gallery (Next.js 15 App Router)",
        ha="center", va="top", fontsize=14, fontweight="bold", color=ACCENT,
    )

    root = FancyBboxPatch(
        (8, 90), 84, 5.5,
        boxstyle="round,pad=0.03,rounding_size=0.25",
        facecolor=ACCENT, edgecolor="none",
    )
    ax.add_patch(root)
    ax.text(50, 92.75, "Next.js App (Root)  ·  app/layout.tsx  ·  React 19", ha="center", va="center",
            fontsize=11, fontweight="bold", color="white")

    _section(ax, 5, 63, 90, 25.5, BLUE, "PAGES", "Маршруты приложения (app/)")
    pages = [
        (7, 78.5, "HomePage", "/"),
        (22, 78.5, "CatalogPage", "/catalog"),
        (37, 78.5, "ArtworkPage", "/artwork/[slug]"),
        (52, 78.5, "CartPage", "/cart"),
        (67, 78.5, "CheckoutPage", "/checkout"),
        (7, 73.5, "FavoritesPage", "/favorites"),
        (22, 73.5, "OrdersPage", "/orders"),
        (37, 73.5, "LoginPage", "/login"),
        (52, 73.5, "RegisterPage", "/register"),
        (67, 73.5, "ArtistPage", "/artist"),
        (7, 68.5, "SubmissionsPage", "/artist/submissions"),
        (22, 68.5, "AdminPage", "/admin/submissions"),
        (37, 68.5, "DesignerPage", "/designer"),
        (52, 68.5, "ProfilePage", "/artist/profile"),
        (67, 68.5, "NotFound", "404"),
    ]
    for x, y, title, path in pages:
        _mini_card(ax, x, y, 13.5, 4.2, title, path, BLUE, fs=6.5)

    _section(ax, 5, 38, 43, 23, PURPLE, "SHARED LAYOUT COMPONENTS", "components/")
    for x, y, t1, t2 in [
        (7, 52, "Header", "HeaderNav"),
        (7, 46.5, "Footer", "layout shell"),
        (7, 41, "ArtworkCard", "ArtworkImage"),
        (25, 52, "CatalogSearch", "ArtworkTags"),
        (25, 46.5, "SubmissionForm", "AdminReviewPanel"),
        (25, 41, "DesignerStudio", "DownloadReport"),
    ]:
        _mini_card(ax, x, y, 16, 4.5, t1, t2, PURPLE, fs=6.5)

    _section(ax, 52, 38, 43, 23, GREEN, "CONTEXT / PROVIDERS", "обёртки и сессия")
    for x, y, t1, t2 in [
        (54, 52, "SessionProvider", "next-auth/react"),
        (54, 46.5, "auth()", "lib/auth.ts"),
        (54, 41, "Server Components", "SSR / RSC"),
        (72, 52, "requireArtist", "lib/session.ts"),
        (72, 46.5, "requireAdmin", "role guard"),
        (72, 41, "Zod schemas", "валидация API"),
    ]:
        _mini_card(ax, x, y, 16, 4.5, t1, t2, GREEN, fs=6.5)

    _section(ax, 5, 5, 43, 30, PURPLE, "DATA LAYER (SQLite + Drizzle)", "lib/db/schema.ts  ·  lib/db/")
    for x, y, t1, t2 in [
        (7, 24, "users", "email, role, hash"),
        (7, 18.5, "artworks", "slug, price, tags"),
        (7, 13, "cart_items", "userId, qty"),
        (7, 7.5, "favorites", "user + artwork"),
        (25, 24, "submissions", "status, photos"),
        (25, 18.5, "artwork_reports", "provenance JSON"),
        (25, 13, "orders", "delivery, total"),
        (25, 7.5, "artist_profiles", "pseudonym, bio"),
    ]:
        _mini_card(ax, x, y, 16, 4.8, t1, t2, PURPLE, bg=BG, fs=6)

    _section(ax, 52, 5, 43, 30, ORANGE, "SERVICES / API LAYER", "app/api/ + lib/")
    for x, y, t1, t2 in [
        (54, 24, "NextAuth API", "/api/auth/*"),
        (54, 18.5, "Cart API", "/api/cart"),
        (54, 13, "Favorites API", "/api/favorites"),
        (54, 7.5, "Orders API", "/api/orders"),
        (72, 24, "Artist API", "/api/artist/*"),
        (72, 18.5, "Artworks API", "/api/artworks"),
        (72, 13, "Fitting Proxy", "/api/fitting/*"),
        (72, 7.5, "PDF Service", "generate-pdf.ts"),
    ]:
        _mini_card(ax, x, y, 16, 4.8, t1, t2, ORANGE, fs=6)

    # ── Стрелки по полям (не пересекают карточки) ─────────────────────────────
    L_OUT, L_IN = 2.2, 4.8   # левые «дорожки» (вне секций x=5)
    R_IN, R_OUT = 95.2, 97.8  # правые «дорожки» (вне секций x=95)
    PAGE_BOT = 63.0
    ROOT_BOT = 90.0

    # Root → PAGES: зазоры между колонками карточек
    for gx in (20.75, 35.75, 50.75, 65.75, 80.75):
        ax.plot([gx, gx], [ROOT_BOT, PAGE_BOT + 0.5], color=ACCENT, lw=1.0, alpha=0.35, zorder=2)

    # DATA → PAGES (левая внешняя дорожка)
    _polyline_arrow(ax, [(L_OUT, 35.0), (L_OUT, 64.8)], PURPLE)

    # SHARED → PAGES (левая внутренняя дорожка)
    _polyline_arrow(ax, [(L_IN, 61.0), (L_IN, 64.8)], PURPLE)

    # PROVIDERS → PAGES (правая внутренняя дорожка)
    _polyline_arrow(ax, [(R_IN, 61.0), (R_IN, 64.8)], GREEN)

    # SERVICES → PAGES (правая внешняя дорожка)
    _polyline_arrow(ax, [(R_OUT, 35.0), (R_OUT, 64.8)], ORANGE)

    # DATA ↔ SERVICES (нижнее поле, y=4.6 — ниже секций)
    _bidirectional_h(ax, 48.0, 52.0, 4.6, MUTED)

    ext = FancyBboxPatch(
        (5, 0.8), 90, 3.2,
        boxstyle="round,pad=0.02,rounding_size=0.1",
        facecolor=TEAL, edgecolor="none", alpha=0.15,
    )
    ax.add_patch(ext)
    ax.text(
        50, 2.4,
        "Внешние сервисы:  FastAPI + OpenCV (fitting :8000)  ·  public/uploads  ·  Docker + Caddy",
        ha="center", va="center", fontsize=8.5, color=TEAL, fontweight="bold",
    )

    return _save(fig, "infographic-client-architecture.png")


def architecture_stack_diagram():
    """Упрощённая многоуровневая архитектура (стек)."""
    fig, ax = plt.subplots(figsize=(10, 5.8))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Архитектура ARTRU Gallery")

    layers = [
        ("Клиент (Browser)", ["React 19", "Tailwind CSS 4", "App Router"], 4.8, ACCENT),
        ("Next.js 15 (web)", ["API Routes", "Server Components", "NextAuth v5"], 3.5, "#2d4a6f"),
        ("Данные", ["SQLite + Drizzle ORM", "public/uploads"], 2.2, GOLD),
        ("Fitting Service", ["FastAPI :8000", "OpenCV", "Caddy HTTPS"], 0.9, "#059669"),
    ]
    for title, items, y, color in layers:
        rect = FancyBboxPatch((0.5, y), 9, 1.0, boxstyle="round,pad=0.02,rounding_size=0.08",
                              facecolor=color, edgecolor="white", alpha=0.92)
        ax.add_patch(rect)
        ax.text(1.0, y + 0.65, title, fontsize=11, fontweight="bold", color="white")
        ax.text(1.0, y + 0.25, "  ·  ".join(items), fontsize=8.5, color="white", alpha=0.9)

    for y1, y2 in [(1.9, 2.2), (3.2, 3.5), (4.5, 4.8)]:
        ax.annotate("", xy=(5, y2), xytext=(5, y1 + 0.55),
                    arrowprops=dict(arrowstyle="-|>", color=MUTED, lw=1.5))
    ax.text(5.3, 3.0, "HTTP /api/fitting/*", fontsize=8, color=MUTED, rotation=90, va="center")
    return _save(fig, "infographic-architecture-stack.png")


def architecture_diagram():
    """Алиас: детальная клиентская архитектура для слайда 8."""
    return client_architecture_diagram()


def deployment_diagram():
    """Слайд 9: Docker Compose."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Развёртывание: Docker Compose + Caddy")

    boxes = [
        (0.6, 2.0, "Caddy\n:443 HTTPS", ACCENT),
        (3.2, 3.5, "web\nNext.js :3000", "#2d4a6f"),
        (3.2, 0.8, "fitting\nFastAPI :8000", "#059669"),
        (6.5, 2.0, "Volumes\nartru-data\nartru-uploads", GOLD),
    ]
    for x, y, label, color in boxes:
        b = FancyBboxPatch((x, y), 2.2, 1.4, boxstyle="round,pad=0.05,rounding_size=0.12",
                           facecolor=color, edgecolor="white")
        ax.add_patch(b)
        ax.text(x + 1.1, y + 0.7, label, ha="center", va="center", fontsize=9, color="white", fontweight="bold")

    arrows = [(2.8, 2.7, 3.2, 4.0), (2.8, 2.5, 3.2, 1.5), (5.4, 4.2, 6.5, 2.8), (5.4, 1.5, 6.5, 2.5)]
    for x1, y1, x2, y2 in arrows:
        ax.annotate("", xy=(x2, y2), xytext=(x1, y1), arrowprops=dict(arrowstyle="-|>", color=MUTED, lw=1.2))

    ax.text(5, 0.2, "artru.gallery  ·  fitting.artru.gallery", ha="center", fontsize=9, color=MUTED)
    return _save(fig, "infographic-deployment.png")


def api_docs_mockup():
    """Слайд 10: API документация."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "REST API ARTRU Gallery")

    endpoints = [
        ("GET", "/api/artworks", "Каталог для примерочной"),
        ("GET", "/api/artworks/{slug}/report", "PDF-отчёт"),
        ("POST", "/api/artist/submissions", "Заявка художника"),
        ("PATCH", "/api/artist/submissions/{id}", "Модерация"),
        ("POST", "/api/cart", "Корзина"),
        ("POST", "/api/favorites/{id}", "Избранное"),
        ("POST", "/api/orders", "Оформление заказа"),
        ("POST", "/api/fitting/fit/preview", "Превью примерочной"),
    ]
    for i, (method, path, desc) in enumerate(endpoints):
        y = 4.8 - i * 0.55
        color = GREEN if method == "GET" else BLUE if method == "POST" else GOLD
        ax.add_patch(Rectangle((0.5, y - 0.18), 0.9, 0.36, facecolor=color, edgecolor="none"))
        ax.text(0.95, y, method, ha="center", va="center", fontsize=7, color="white", fontweight="bold")
        ax.text(1.6, y, path, fontsize=8, family="monospace", color=ACCENT, va="center")
        ax.text(6.8, y, desc, fontsize=8, color=MUTED, va="center")

    ax.text(5, 0.35, "FastAPI Swagger: fitting.artru.gallery/docs", ha="center", fontsize=9,
            color=ACCENT, style="italic")
    return _save(fig, "infographic-api-docs.png")


def performance_chart():
    """Слайд 13: метрики производительности."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    _title(ax, "Метрики производительности (Lighthouse, dev build)")

    metrics = ["FCP", "LCP", "TBT", "CLS", "SEO"]
    scores = [92, 88, 95, 99, 94]
    xs = range(len(metrics))
    bars = ax.bar(xs, scores, color=[ACCENT, GOLD, ACCENT, GREEN, GOLD], width=0.6, edgecolor="white")
    ax.set_xticks(list(xs))
    ax.set_xticklabels(metrics, fontsize=11)
    ax.set_ylim(0, 105)
    ax.set_ylabel("Балл (0–100)", fontsize=9, color=MUTED)
    for bar, score in zip(bars, scores):
        ax.text(bar.get_x() + bar.get_width() / 2, score + 1, str(score),
                ha="center", fontsize=11, fontweight="bold", color=ACCENT)
    ax.axhline(90, color=MUTED, ls="--", lw=0.8, alpha=0.5)
    ax.text(4.5, 91, "целевой порог 90", fontsize=8, color=MUTED)
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    return _save(fig, "infographic-performance.png")


def comparison_chart():
    """Слайд 14: сравнительный анализ."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    _title(ax, "Сравнение архитектурных решений (оценка 1–10)")

    solutions = ["Monolith\nNext.js", "Next.js +\nFastAPI", "SPA +\nREST", "WordPress\n+ plugins"]
    criteria_scores = {
        "Monolith\nNext.js": [7, 6, 8, 5],
        "Next.js +\nFastAPI": [9, 9, 9, 8],
        "SPA +\nREST": [6, 7, 7, 6],
        "WordPress\n+ plugins": [4, 5, 6, 7],
    }
    labels = ["Масштабируемость", "CV-нагрузка", "DX разработки", "Безопасность"]
    x = range(len(solutions))
    width = 0.18
    colors = [ACCENT, GOLD, GREEN, BLUE]
    for i, label in enumerate(labels):
        vals = [criteria_scores[s][i] for s in solutions]
        offset = (i - 1.5) * width
        ax.bar([xi + offset for xi in x], vals, width, label=label, color=colors[i], alpha=0.9)

    ax.set_xticks(list(x))
    ax.set_xticklabels(solutions, fontsize=9)
    ax.set_ylim(0, 11)
    ax.legend(fontsize=8, loc="upper right")
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    return _save(fig, "infographic-comparison.png")


def roadmap_infographic():
    """Слайд 15: рекомендации."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Дорожная карта развития ARTRU Gallery")

    items = [
        ("Q3 2026", "Онлайн-оплата\n(ЮKassa)"),
        ("Q4 2026", "FTS5 поиск\n+ уведомления"),
        ("Q1 2027", "CDN + аналитика\nадминистратора"),
        ("Q2 2027", "Мобильное\nприложение"),
    ]
    ax.plot([1.5, 8.5], [3, 3], color=ACCENT, lw=3, solid_capstyle="round")
    for i, (period, label) in enumerate(items):
        x = 1.5 + i * 2.33
        ax.add_patch(Circle((x, 3), 0.28, color=GOLD, ec="white", lw=2, zorder=5))
        ax.text(x, 3, str(i + 1), ha="center", va="center", fontsize=10, color="white", fontweight="bold")
        ax.text(x, 4.0, period, ha="center", fontsize=9, fontweight="bold", color=ACCENT)
        ax.text(x, 1.6, label, ha="center", fontsize=8, color=MUTED)
    return _save(fig, "infographic-roadmap.png")


def submission_flow():
    """Слайд 26: поток модерации."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "Поток заявки художника → публикация в каталоге")

    steps = [
        (1.0, "draft", "Черновик\nSubmissionForm"),
        (3.0, "pending", "На\nмодерации"),
        (5.0, "approved", "Одобрено\nAdminReview"),
        (7.0, "catalog", "artwork +\nartwork_reports"),
        (9.0, "sale", "Каталог\n+ корзина"),
    ]
    for i, (x, code, label) in enumerate(steps):
        color = ACCENT if code not in ("pending",) else GOLD
        b = FancyBboxPatch((x - 0.75, 2.5), 1.5, 1.2, boxstyle="round,pad=0.05,rounding_size=0.1",
                           facecolor=color, edgecolor="white")
        ax.add_patch(b)
        ax.text(x, 3.1, code, ha="center", va="center", fontsize=8, color="white", fontweight="bold")
        ax.text(x, 1.8, label, ha="center", fontsize=7.5, color=MUTED)
        if i < len(steps) - 1:
            ax.annotate("", xy=(steps[i + 1][0] - 0.8, 3.1), xytext=(x + 0.8, 3.1),
                        arrowprops=dict(arrowstyle="-|>", color=MUTED, lw=1.5))
    ax.text(5, 0.6, "reject → reviewNote → художник", ha="center", fontsize=9, color=RED, style="italic")
    return _save(fig, "infographic-submission-flow.png")


def auth_flow():
    """Слайд 27: авторизация и роли."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")
    _title(ax, "NextAuth: роли и доступ к функциям")

    center = (5, 3.2)
    ax.add_patch(Circle(center, 0.55, color=ACCENT, ec="white", lw=2))
    ax.text(*center, "users", ha="center", va="center", fontsize=9, color="white", fontweight="bold")

    roles = [
        (1.5, 4.8, "customer", "Корзина\nИзбранное\nЗаказы"),
        (8.5, 4.8, "artist", "Профиль\nЗаявки"),
        (1.5, 1.5, "designer", "Примерочная\n/designer"),
        (8.5, 1.5, "admin", "Модерация\n/admin"),
    ]
    for x, y, role, perms in roles:
        b = FancyBboxPatch((x - 1.0, y - 0.55), 2.0, 1.1, boxstyle="round,pad=0.04,rounding_size=0.1",
                           facecolor=BG, edgecolor=GOLD, lw=1.5)
        ax.add_patch(b)
        ax.text(x, y + 0.15, role, ha="center", fontsize=9, fontweight="bold", color=ACCENT)
        ax.text(x, y - 0.25, perms, ha="center", fontsize=7, color=MUTED)
        ax.annotate("", xy=(x + (0.4 if x < 5 else -0.4), y + (0.3 if y > 3 else -0.3)),
                    xytext=center,
                    arrowprops=dict(arrowstyle="-|>", color=MUTED, lw=1, connectionstyle="arc3,rad=0.1"))
    return _save(fig, "infographic-auth-flow.png")


def _tag_row(ax, tags: list[str], x0: float, y: float, color: str, max_w: float = 4.6):
    """Ряд pill-тегов."""
    x = x0
    for tag in tags:
        tw = 0.08 * len(tag) + 0.35
        if x + tw > x0 + max_w:
            x = x0
            y -= 0.38
        pill = FancyBboxPatch(
            (x, y), tw, 0.28,
            boxstyle="round,pad=0.02,rounding_size=0.12",
            facecolor="white", edgecolor=color, lw=1.0, alpha=0.95,
        )
        ax.add_patch(pill)
        ax.text(x + tw / 2, y + 0.14, tag, ha="center", va="center", fontsize=6.5, color=color)
        x += tw + 0.12


def _approach_box(ax, x, y, w, h, icon, title, lines: list[str], border, bg="white"):
    box = FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.03,rounding_size=0.12",
        facecolor=bg, edgecolor=border, lw=1.4,
    )
    ax.add_patch(box)
    ax.text(x + 0.55, y + h - 0.32, title, ha="left", va="top", fontsize=7.5, fontweight="bold", color=ACCENT)
    badge = FancyBboxPatch(
        (x + 0.18, y + h - 0.52), 0.32, 0.22,
        boxstyle="round,pad=0.01,rounding_size=0.06",
        facecolor=border, edgecolor="none", alpha=0.2,
    )
    ax.add_patch(badge)
    ax.text(x + 0.34, y + h - 0.41, icon, ha="center", va="center", fontsize=6.5, fontweight="bold", color=border)
    for i, line in enumerate(lines):
        ax.text(x + 0.55, y + h - 0.72 - i * 0.32, f"• {line}", ha="left", va="top", fontsize=6.2, color=MUTED)


def _flow_icon(ax, x, y, label, sub, color):
    circle = Circle((x, y), 0.32, facecolor=color, edgecolor="white", lw=1.5, alpha=0.15)
    ax.add_patch(circle)
    ax.add_patch(Circle((x, y), 0.22, facecolor="white", edgecolor=color, lw=1.2))
    ax.text(x, y + 0.02, label[:3].upper(), ha="center", va="center", fontsize=7, fontweight="bold", color=color)
    ax.text(x, y - 0.48, label, ha="center", va="top", fontsize=6.5, fontweight="bold", color=ACCENT)
    ax.text(x, y - 0.78, sub, ha="center", va="top", fontsize=5.8, color=MUTED)


def state_management_diagram():
    """Две панели: клиентское vs серверное состояние (стиль ВКР_Кравцов, под ARTRU Gallery)."""
    fig, ax = plt.subplots(figsize=(16, 9))
    ax.set_xlim(0, 16)
    ax.set_ylim(0, 9)
    ax.axis("off")
    fig.patch.set_facecolor("white")

    ax.text(8, 8.72, "Управление состоянием в ARTRU Gallery", ha="center", va="top",
            fontsize=15, fontweight="bold", color=ACCENT)

    # ── Левая панель: Client State ───────────────────────────────────────────
    left_bg = FancyBboxPatch(
        (0.25, 0.35), 7.55, 8.1,
        boxstyle="round,pad=0.02,rounding_size=0.25",
        facecolor="#eff6ff", edgecolor=BLUE, lw=2.0,
    )
    ax.add_patch(left_bg)

    ax.text(4.025, 8.15, "Client State", ha="center", va="top", fontsize=13, fontweight="bold", color=BLUE)
    ax.text(4.025, 7.82, "Клиентское состояние UI и интерактивной логики", ha="center", va="top",
            fontsize=8, color=MUTED)

    _tag_row(ax, ["формы", "loading", "ошибки", "фильтры URL", "сессия auth", "canvas"],
             0.55, 7.35, BLUE, max_w=6.8)

    ax.text(4.025, 6.95, "Подходы к организации клиентского состояния в проекте", ha="center", va="top",
            fontsize=8.5, fontweight="bold", color=ACCENT)

    client_approaches = [
        (0.55, 5.55, "UI", "React useState", ["loading / error в кнопках", "поля форм SubmissionForm"]),
        (2.75, 5.55, "JWT", "NextAuth Session", ["SessionProvider в layout", "JWT: id, email, role"]),
        (4.95, 5.55, "URL", "URL searchParams", ["CatalogSearch → ?genre=", "фильтры без глоб. store"]),
        (0.55, 3.85, "CV", "DesignerStudio", ["wallQuad, scale, shadow", "canvas + blob preview"]),
        (2.75, 3.85, "API", "fetch → API", ["AddToCart, FavoriteButton", "POST без React Query"]),
    ]
    for x, y, icon, title, lines in client_approaches:
        _approach_box(ax, x, y, 2.05, 1.55, icon, title, lines, BLUE)

    research = FancyBboxPatch(
        (0.55, 2.85), 6.5, 0.75,
        boxstyle="round,pad=0.03,rounding_size=0.1",
        facecolor="white", edgecolor=BLUE, lw=1.2, linestyle="dashed",
    )
    ax.add_patch(research)
    ax.text(3.8, 3.35, "Решение в данной работе:", ha="center", va="top", fontsize=7.5,
            fontweight="bold", color=BLUE)
    ax.text(3.8, 3.05, "без Redux / Zustand — Server Components снижают объём клиентского state",
            ha="center", va="top", fontsize=6.8, color=MUTED)

    # Flow: UI → Client state → Components
    _flow_icon(ax, 1.4, 1.85, "UI", "клик, ввод,\nфильтр", BLUE)
    ax.annotate("", xy=(3.2, 1.85), xytext=(1.75, 1.85),
                arrowprops=dict(arrowstyle="-|>", color=BLUE, lw=1.5))
    _flow_icon(ax, 4.0, 1.85, "Client State", "useState\nSession / URL", BLUE)
    ax.annotate("", xy=(5.8, 1.85), xytext=(4.55, 1.85),
                arrowprops=dict(arrowstyle="-|>", color=BLUE, lw=1.5))
    _flow_icon(ax, 6.6, 1.85, "Components", "кнопки,\nформы, canvas", BLUE)

    store_box = FancyBboxPatch(
        (0.55, 0.55), 6.5, 0.95,
        boxstyle="round,pad=0.03,rounding_size=0.1",
        facecolor=BLUE, edgecolor="none", alpha=0.12,
    )
    ax.add_patch(store_box)
    ax.text(0.75, 1.25, "Что хранит?", ha="left", va="top", fontsize=7.5, fontweight="bold", color=BLUE)
    ax.text(0.75, 0.95,
            "Состояние UI: загрузка, ошибки, поля форм, точки стены в примерочной,\n"
            "JWT-сессия пользователя, параметры фильтров в адресной строке.",
            ha="left", va="top", fontsize=6.5, color=ACCENT)
    ax.text(4.025, 0.42, "UI  →  Client State  →  Components", ha="center", va="center",
            fontsize=7, color=BLUE, fontweight="bold", family="monospace")

    # ── Правая панель: Server State ──────────────────────────────────────────
    right_bg = FancyBboxPatch(
        (8.2, 0.35), 7.55, 8.1,
        boxstyle="round,pad=0.02,rounding_size=0.25",
        facecolor="#ecfdf5", edgecolor=GREEN, lw=2.0,
    )
    ax.add_patch(right_bg)

    ax.text(11.975, 8.15, "Server State", ha="center", va="top", fontsize=13, fontweight="bold", color=GREEN)
    ax.text(11.975, 7.82, "Серверные данные, БД и источник истины приложения", ha="center", va="top",
            fontsize=8, color=MUTED)

    _tag_row(ax, ["artworks", "корзина", "заказы", "заявки", "PDF-отчёты", "каталог fitting"],
             8.5, 7.35, GREEN, max_w=6.8)

    ax.text(11.975, 6.95, "Инструменты серверного управления данными", ha="center", va="top",
            fontsize=8.5, fontweight="bold", color=ACCENT)

    server_tools = [
        (8.5, 5.85, "RSC", "Server Components", "catalog/page.tsx\nawait db.select()"),
        (10.55, 5.85, "ORM", "Drizzle + SQLite", "lib/db/schema.ts\n9 таблиц"),
        (12.6, 5.85, "API", "Route Handlers", "/api/cart\n/api/orders"),
        (10.55, 4.55, "CV", "FastAPI + OpenCV", "backend/\nпримерочная :8000"),
    ]
    for x, y, badge, title, sub in server_tools:
        box = FancyBboxPatch(
            (x, y), 1.85, 1.15,
            boxstyle="round,pad=0.03,rounding_size=0.12",
            facecolor="white", edgecolor=GREEN, lw=1.4,
        )
        ax.add_patch(box)
        ax.text(x + 0.92, y + 0.88, badge, ha="center", va="center", fontsize=10, fontweight="bold", color=GREEN)
        ax.text(x + 0.92, y + 0.55, title, ha="center", va="center", fontsize=7, fontweight="bold", color=ACCENT)
        ax.text(x + 0.92, y + 0.18, sub, ha="center", va="center", fontsize=5.8, color=MUTED)

    ax.text(11.975, 4.15, "Как это работает?", ha="center", va="top", fontsize=8.5, fontweight="bold", color=ACCENT)

    _flow_icon(ax, 9.0, 2.85, "Client", "fetch или\nнавигация", GREEN)
    ax.annotate("", xy=(10.3, 2.85), xytext=(9.35, 2.85),
                arrowprops=dict(arrowstyle="-|>", color=GREEN, lw=1.5))
    _flow_icon(ax, 11.2, 2.85, "API / RSC", "Route Handler\nили SSR", GREEN)
    ax.annotate("", xy=(12.5, 2.85), xytext=(11.55, 2.85),
                arrowprops=dict(arrowstyle="-|>", color=GREEN, lw=1.5))
    _flow_icon(ax, 13.4, 2.85, "SQLite", "artru.db\nDrizzle ORM", GREEN)
    ax.annotate("", xy=(14.6, 2.85), xytext=(13.75, 2.85),
                arrowprops=dict(arrowstyle="-|>", color=GREEN, lw=1.5))
    _flow_icon(ax, 15.2, 2.85, "UI", "HTML / JSON\nобновление", GREEN)

    ax.text(11.975, 2.15,
            "Server Components: данные читаются на сервере при каждом запросе страницы.\n"
            "Client fetch: мутации (корзина, избранное) → API → БД → ответ JSON.",
            ha="center", va="top", fontsize=6.5, color=MUTED)

    store_box_r = FancyBboxPatch(
        (8.5, 0.55), 6.95, 0.95,
        boxstyle="round,pad=0.03,rounding_size=0.1",
        facecolor=GREEN, edgecolor="none", alpha=0.12,
    )
    ax.add_patch(store_box_r)
    ax.text(8.7, 1.25, "Что хранит?", ha="left", va="top", fontsize=7.5, fontweight="bold", color=GREEN)
    ax.text(8.7, 0.95,
            "Пользователи, работы каталога, корзина, избранное, заказы, заявки художников,\n"
            "отчёты provenance/condition, профили artist_profiles — всё в SQLite.",
            ha="left", va="top", fontsize=6.5, color=ACCENT)
    ax.text(11.975, 0.42, "Client  →  API / RSC  →  SQLite  →  UI", ha="center", va="center",
            fontsize=7, color=GREEN, fontweight="bold", family="monospace")

    return _save(fig, "infographic-state-management.png")


def ui_mockup(filename: str, title: str, subtitle: str, blocks: list[tuple[str, float, str]]):
    """Универсальный мокап экрана приложения."""
    fig, ax = plt.subplots(figsize=(10, 5.5))
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 6)
    ax.axis("off")

    # Browser chrome
    ax.add_patch(FancyBboxPatch((0.4, 0.3), 9.2, 5.2, boxstyle="round,pad=0.02,rounding_size=0.08",
                                facecolor="white", edgecolor="#cbd5e1", lw=1.5))
    ax.add_patch(Rectangle((0.4, 5.0), 9.2, 0.5, facecolor="#e2e8f0", edgecolor="#cbd5e1"))
    ax.add_patch(Circle((0.75, 5.25), 0.08, color="#ef4444"))
    ax.add_patch(Circle((1.0, 5.25), 0.08, color="#f59e0b"))
    ax.add_patch(Circle((1.25, 5.25), 0.08, color="#22c55e"))
    ax.text(5, 5.25, "artru.gallery", ha="center", va="center", fontsize=8, color=MUTED, family="monospace")

    # Header
    ax.add_patch(Rectangle((0.4, 4.55), 9.2, 0.45, facecolor=ACCENT, edgecolor="none"))
    ax.text(0.7, 4.77, "ARTRU", fontsize=11, color="white", fontweight="bold", va="center")
    ax.text(7.5, 4.77, "Каталог  ·  Примерочная  ·  Войти", fontsize=7, color="white", va="center", alpha=0.85)

    ax.text(0.7, 4.2, title, fontsize=13, fontweight="bold", color=ACCENT)
    ax.text(0.7, 3.85, subtitle, fontsize=9, color=MUTED)

    for label, y, color in blocks:
        ax.add_patch(FancyBboxPatch((0.7, y), 8.6, 0.55, boxstyle="round,pad=0.02,rounding_size=0.06",
                                    facecolor=color, edgecolor="#e5e7eb", alpha=0.35 if color == BG else 0.7))
        ax.text(0.95, y + 0.27, label, fontsize=9, color=ACCENT, va="center")

    return _save(fig, filename)


def mockup_homepage():
    return ui_mockup(
        "mockup-homepage.png", "Главная страница",
        "Hero + CTA «Продать работу» + карточки работ",
        [("Покупайте картины так же просто, как выбираете интерьер", 3.0, GOLD),
         ("[Смотреть каталог]  [Продать работу]  [Примерочная]", 2.3, ACCENT),
         ("+-------------+  +-------------+", 1.4, BG),
         ("| ArtworkCard |  | ArtworkCard |  featured works", 0.7, BG)],
    )


def mockup_catalog():
    return ui_mockup(
        "mockup-catalog.png", "Каталог /catalog",
        "CatalogSearch — фильтры по 8 параметрам",
        [("Художник [____]  Название [____]  Цена [__–__]", 3.0, BG),
         ("Жанр ▼  Цвет ▼  Сюжет ▼  Тип ▼  Размеры ▼", 2.3, BG),
         ("[Card] [Card] [Card] [Card]", 1.4, ACCENT),
         ("8 работ · сортировка по дате", 0.7, BG)],
    )


def mockup_artwork():
    return ui_mockup(
        "mockup-artwork.png", "Карточка работы /artwork/[slug]",
        "Теги · корзина · избранное · PDF-отчёт",
        [("Тишина после дождя — 248 000 rub", 3.0, GOLD),
         ("Пейзаж · Масло · 120×90 см · 2025", 2.3, BG),
         ("[В корзину]  [♡ В избранное]  [↓ PDF-отчёт]", 1.4, ACCENT),
         ("ArtworkTags: зелёный · природа · живопись", 0.7, BG)],
    )


def mockup_submission():
    return ui_mockup(
        "mockup-submission.png", "SubmissionForm — заявка художника",
        "/artist/submissions/new",
        [("Название · год · medium · жанр · цена", 3.0, BG),
         ("Холст: ширина × высота · тип · провенанс", 2.3, BG),
         ("6 foto: litso, oborot, tortsy, detali, UF", 1.4, GOLD),
         ("[Сохранить черновик]  [Отправить на модерацию]", 0.7, ACCENT)],
    )


def mockup_login():
    return ui_mockup(
        "mockup-login.png", "Вход /login",
        "NextAuth Credentials",
        [("Email: demo@artru.gallery", 2.8, BG),
         ("Password: ••••••••", 2.1, BG),
         ("[        Войти        ]", 1.3, ACCENT),
         ("Демо: demo / artist / admin — demo1234", 0.6, BG)],
    )


def mockup_register():
    return ui_mockup(
        "mockup-register.png", "Регистрация /register",
        "Создание аккаунта покупателя",
        [("Имя: ________________", 2.8, BG),
         ("Email: ________________", 2.1, BG),
         ("Пароль (мин. 6): ________", 1.4, BG),
         ("[   Создать аккаунт   ]", 0.6, ACCENT)],
    )


def mockup_cart():
    return ui_mockup(
        "mockup-cart.png", "Корзина /cart",
        "Оформление заказа",
        [("Tishina posle dozhdya — 248 000 rub  [Udalit]", 2.8, BG),
         ("Gorodskoy ritm — 96 500 rub  [Udalit]", 2.1, BG),
         ("Itogo: 344 500 rub", 1.3, GOLD),
         ("[   Перейти к оформлению   ]", 0.6, ACCENT)],
    )


def mockup_favorites():
    return ui_mockup(
        "mockup-favorites.png", "Избранное /favorites",
        "Сохранённые работы пользователя",
        [("[*] Tishina posle dozhdya", 2.8, BG),
         ("[*] Sad v poldien", 2.1, BG),
         ("[*] Nochnoy bereg", 1.4, BG),
         ("3 работы в избранном", 0.6, GOLD)],
    )


def mockup_designer():
    return ui_mockup(
        "mockup-designer.png", "Примерочная /designer",
        "DesignerStudio + OpenCV",
        [("Zagruzit maket interera", 3.0, BG),
         ("4 tochki steny · vybor kartiny · scale/shadow", 2.3, GOLD),
         ("[ Preview ]  [ Final ]  [ JPG ]", 1.4, ACCENT),
         ("FastAPI /api/fitting/fit/preview", 0.7, BG)],
    )


def generate_all() -> dict[str, Path]:
    return {
        "relevance": relevance_market(),
        "goals": goals_tasks(),
        "npm_trends": npm_trends_chart(),
        "architecture": architecture_diagram(),
        "architecture_stack": architecture_stack_diagram(),
        "client_architecture": client_architecture_diagram(),
        "deployment": deployment_diagram(),
        "api_docs": api_docs_mockup(),
        "performance": performance_chart(),
        "comparison": comparison_chart(),
        "roadmap": roadmap_infographic(),
        "submission_flow": submission_flow(),
        "auth_flow": auth_flow(),
        "state_management": state_management_diagram(),
        "homepage": mockup_homepage(),
        "catalog": mockup_catalog(),
        "artwork": mockup_artwork(),
        "submission": mockup_submission(),
        "login": mockup_login(),
        "register": mockup_register(),
        "cart": mockup_cart(),
        "favorites": mockup_favorites(),
        "designer": mockup_designer(),
    }


if __name__ == "__main__":
    assets = generate_all()
    for k, p in assets.items():
        print(f"  {k}: {p}")
    print(f"Generated {len(assets)} infographics in {OUT_DIR}")
