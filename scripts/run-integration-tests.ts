/**
 * Интеграционное тестирование ARTRU Gallery.
 * Запуск: npx tsx scripts/run-integration-tests.ts [--base http://localhost:3000] [--fitting http://127.0.0.1:8000]
 */
import { createClient } from "@libsql/client";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/libsql";
import { eq } from "drizzle-orm";
import fs from "fs";
import path from "path";
import * as schema from "../lib/db/schema";

const BASE = process.argv.find((a) => a.startsWith("--base="))?.split("=")[1] ?? "http://localhost:3000";
const FITTING =
  process.argv.find((a) => a.startsWith("--fitting="))?.split("=")[1] ?? "http://127.0.0.1:8000";

type Result = { name: string; ok: boolean; detail: string; group: string };

const results: Result[] = [];

function record(group: string, name: string, ok: boolean, detail: string) {
  results.push({ group, name, ok, detail });
  const mark = ok ? "PASS" : "FAIL";
  console.log(`  [${mark}] ${name}${detail ? ` — ${detail}` : ""}`);
}

async function fetchJson(url: string, init?: RequestInit) {
  const res = await fetch(url, { ...init, redirect: "manual" });
  const text = await res.text();
  let json: unknown = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    /* not json */
  }
  return { res, text, json };
}

async function testEnvironment() {
  const group = "1. Окружение и БД";
  console.log(`\n=== ${group} ===`);

  const dbPath = path.join(process.cwd(), "data", "artru.db");
  record(group, "Файл SQLite существует", fs.existsSync(dbPath), dbPath);

  const client = createClient({ url: `file:${dbPath.replace(/\\/g, "/")}` });
  const db = drizzle(client, { schema });

  const users = await db.select().from(schema.users);
  record(group, "Таблица users доступна", users.length > 0, `${users.length} пользователей`);

  const artworks = await db.select().from(schema.artworks);
  record(group, "Каталог artworks не пуст", artworks.length >= 1, `${artworks.length} работ`);

  const demo = users.find((u) => u.email === "demo@artru.gallery");
  if (demo?.passwordHash) {
    const match = await bcrypt.compare("demo1234", demo.passwordHash);
    record(group, "Демо-пароль demo1234 валиден", match, "demo@artru.gallery");
  } else {
    record(group, "Демо-пароль demo1234 валиден", false, "demo user not found");
  }

  const uploadsDir = path.join(process.cwd(), "public", "uploads");
  record(group, "Папка public/uploads", fs.existsSync(uploadsDir), uploadsDir);

  const catalogImages = path.join(process.cwd(), "public", "images", "catalog");
  record(group, "Локальные изображения каталога", fs.existsSync(catalogImages), catalogImages);
}

async function testPublicPages() {
  const group = "2. Публичные страницы (HTTP 200)";
  console.log(`\n=== ${group} ===`);

  const pages = ["/", "/catalog", "/login", "/register", "/designer"];
  for (const p of pages) {
    try {
      const res = await fetch(`${BASE}${p}`);
      record(group, `GET ${p}`, res.status === 200, `status ${res.status}`);
    } catch (e) {
      record(group, `GET ${p}`, false, String(e));
    }
  }

  try {
    const { json, res } = await fetchJson(`${BASE}/api/artworks`);
    const items = (json as { items?: unknown[] })?.items ?? [];
    record(group, "GET /api/artworks", res.status === 200 && items.length > 0, `${items.length} items`);
  } catch (e) {
    record(group, "GET /api/artworks", false, String(e));
  }
}

async function testArtworkDetail() {
  const group = "3. Карточка работы и PDF";
  console.log(`\n=== ${group} ===`);

  const dbPath = path.join(process.cwd(), "data", "artru.db");
  const client = createClient({ url: `file:${dbPath.replace(/\\/g, "/")}` });
  const db = drizzle(client, { schema });
  const [artwork] = await db.select().from(schema.artworks).limit(1);

  if (!artwork) {
    record(group, "Есть работа в БД", false, "нет artworks");
    return;
  }

  record(group, "Slug работы (ASCII)", /^[\x00-\x7F]+$/.test(artwork.slug), artwork.slug);

  try {
    const res = await fetch(`${BASE}/artwork/${artwork.slug}`);
    record(group, `GET /artwork/${artwork.slug}`, res.status === 200, `status ${res.status}`);
  } catch (e) {
    record(group, "Страница работы", false, String(e));
  }

  try {
    const res = await fetch(`${BASE}/api/artworks/${artwork.slug}/report`);
    const ct = res.headers.get("content-type") ?? "";
    record(
      group,
      "GET PDF-отчёт",
      res.status === 200 && ct.includes("pdf"),
      `status ${res.status}, ${ct}`,
    );
  } catch (e) {
    record(group, "GET PDF-отчёт", false, String(e));
  }
}

async function testAuthAndProtected() {
  const group = "4. Авторизация и защищённые API";
  console.log(`\n=== ${group} ===`);

  try {
    const { res } = await fetchJson(`${BASE}/api/cart`, { method: "POST", body: JSON.stringify({ artworkId: "x" }) });
    record(group, "POST /api/cart без сессии → 401", res.status === 401, `status ${res.status}`);
  } catch (e) {
    record(group, "POST /api/cart без сессии", false, String(e));
  }

  try {
    const { res } = await fetchJson(`${BASE}/api/favorites/1`, { method: "POST" });
    record(group, "POST /api/favorites без сессии → 401", res.status === 401, `status ${res.status}`);
  } catch (e) {
    record(group, "POST /api/favorites без сессии", false, String(e));
  }

  try {
    const { res } = await fetchJson(`${BASE}/api/orders`, { method: "GET" });
    record(group, "GET /api/orders без сессии → 401", res.status === 401, `status ${res.status}`);
  } catch (e) {
    record(group, "GET /api/orders без сессии", false, String(e));
  }

  try {
    const { res, json } = await fetchJson(`${BASE}/api/register`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: "Test User",
        email: `test-${Date.now()}@example.com`,
        password: "testpass123",
      }),
    });
    record(group, "POST /api/register", res.status === 200 || res.status === 201, `status ${res.status}`);
    if (json && typeof json === "object" && "error" in json) {
      record(group, "Регистрация без ошибки", false, String((json as { error: string }).error));
    }
  } catch (e) {
    record(group, "POST /api/register", false, String(e));
  }

  try {
    const csrf = await fetch(`${BASE}/api/auth/csrf`);
    record(group, "NextAuth CSRF endpoint", csrf.status === 200, `status ${csrf.status}`);
  } catch (e) {
    record(group, "NextAuth CSRF endpoint", false, String(e));
  }
}

async function testCatalogFilters() {
  const group = "5. Каталог и фильтры";
  console.log(`\n=== ${group} ===`);

  try {
    const res = await fetch(`${BASE}/catalog?genre=Пейзаж`);
    record(group, "Фильтр по жанру в URL", res.status === 200, "status 200");
  } catch (e) {
    record(group, "Фильтр по жанру", false, String(e));
  }

  try {
    const res = await fetch(`${BASE}/catalog?sort=price-asc`);
    record(group, "Сортировка по цене", res.status === 200, "status 200");
  } catch (e) {
    record(group, "Сортировка по цене", false, String(e));
  }
}

async function testArtistAdminPages() {
  const group = "6. Страницы ролей (доступность маршрутов)";
  console.log(`\n=== ${group} ===`);

  const routes = [
    "/artist",
    "/artist/profile",
    "/artist/submissions",
    "/admin/submissions",
    "/cart",
    "/favorites",
    "/orders",
    "/checkout",
  ];

  for (const p of routes) {
    try {
      const res = await fetch(`${BASE}${p}`, { redirect: "manual" });
      const ok = res.status === 200 || res.status === 307 || res.status === 302 || res.status === 308;
      record(group, `GET ${p}`, ok, `status ${res.status}`);
    } catch (e) {
      record(group, `GET ${p}`, false, String(e));
    }
  }
}

async function testFittingService() {
  const group = "7. Python-примерочная (FastAPI)";
  console.log(`\n=== ${group} ===`);

  try {
    const { json, res } = await fetchJson(`${FITTING}/api/health`);
    record(
      group,
      "GET /api/health",
      res.status === 200 && (json as { status?: string })?.status === "ok",
      `status ${res.status}`,
    );
  } catch (e) {
    record(group, "GET /api/health", false, `сервис недоступен: ${e}`);
  }

  try {
    const { json, res } = await fetchJson(`${FITTING}/api/artworks`);
    const items = (json as { items?: unknown[] })?.items ?? (Array.isArray(json) ? json : []);
    record(group, "GET /api/artworks (Python)", res.status === 200, `${Array.isArray(items) ? items.length : "?"} items`);
  } catch (e) {
    record(group, "GET /api/artworks (Python)", false, String(e));
  }

  try {
    const { res, json } = await fetchJson(`${BASE}/api/fitting/health`);
    record(
      group,
      "Прокси Next.js → /api/fitting/health",
      res.status === 200 || res.status === 503,
      res.status === 503 ? "fitting не запущен (503)" : `status ${res.status}`,
    );
    if (res.status === 200) {
      record(
        group,
        "Прокси возвращает ok",
        (json as { status?: string })?.status === "ok",
        JSON.stringify(json).slice(0, 80),
      );
    }
  } catch (e) {
    record(group, "Прокси /api/fitting/health", false, String(e));
  }
}

async function testDbIntegrity() {
  const group = "8. Целостность данных";
  console.log(`\n=== ${group} ===`);

  const dbPath = path.join(process.cwd(), "data", "artru.db");
  const client = createClient({ url: `file:${dbPath.replace(/\\/g, "/")}` });
  const db = drizzle(client, { schema });

  const approved = await db
    .select()
    .from(schema.submissions)
    .where(eq(schema.submissions.status, "approved"));
  const artworkCount = (await db.select().from(schema.artworks)).length;
  record(group, "Одобренные заявки ↔ каталог", approved.length <= artworkCount, `${approved.length} approved, ${artworkCount} artworks`);

  const withReports = await db.select().from(schema.artworkReports);
  record(group, "PDF-отчёты artwork_reports", withReports.length >= 1, `${withReports.length} отчётов`);

  const roles = await db.select({ role: schema.users.role }).from(schema.users);
  const roleSet = new Set(roles.map((r) => r.role));
  record(
    group,
    "Роли customer/artist/admin",
    roleSet.has("customer") && roleSet.has("artist") && roleSet.has("admin"),
    [...roleSet].join(", "),
  );
}

async function main() {
  console.log("ARTRU Gallery — интеграционное тестирование");
  console.log(`Base URL: ${BASE}`);
  console.log(`Fitting URL: ${FITTING}`);

  let serverOk = false;
  for (let attempt = 0; attempt < 3 && !serverOk; attempt++) {
    try {
      const res = await fetch(BASE, { signal: AbortSignal.timeout(30000) });
      serverOk = res.status < 500;
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }

  if (!serverOk) {
    console.error(`\nОШИБКА: Next.js недоступен по ${BASE}`);
    console.error("Запустите: npm run dev");
    process.exit(1);
  }

  await testEnvironment();
  await testPublicPages();
  await testArtworkDetail();
  await testAuthAndProtected();
  await testCatalogFilters();
  await testArtistAdminPages();
  await testFittingService();
  await testDbIntegrity();

  const passed = results.filter((r) => r.ok).length;
  const failed = results.filter((r) => !r.ok).length;
  const total = results.length;

  console.log("\n" + "=".repeat(60));
  console.log(`ИТОГО: ${passed}/${total} пройдено, ${failed} провалено`);
  console.log("=".repeat(60));

  if (failed > 0) {
    console.log("\nПроваленные тесты:");
    for (const r of results.filter((x) => !x.ok)) {
      console.log(`  • [${r.group}] ${r.name}: ${r.detail}`);
    }
  }

  const reportPath = path.join(process.cwd(), "docs", "test-report.md");
  const lines = [
    "# Отчёт интеграционного тестирования ARTRU Gallery",
    "",
    `**Дата:** ${new Date().toISOString().slice(0, 19).replace("T", " ")}`,
    `**Base URL:** ${BASE}`,
    `**Fitting URL:** ${FITTING}`,
    "",
    `## Результат: ${passed}/${total} (${failed} ошибок)`,
    "",
    "| Группа | Тест | Результат | Детали |",
    "|--------|------|-----------|--------|",
    ...results.map(
      (r) => `| ${r.group.replace(/\|/g, "/")} | ${r.name} | ${r.ok ? "✅ PASS" : "❌ FAIL"} | ${r.detail.replace(/\|/g, "/")} |`,
    ),
    "",
    "## Методика",
    "",
    "- Проверка окружения и SQLite",
    "- HTTP-запросы к публичным страницам и API",
    "- Защита API без авторизации (ожидается 401)",
    "- PDF-отчёт, фильтры каталога",
    "- Python FastAPI health + прокси Next.js",
    "- Целостность данных в БД",
    "",
  ];
  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, lines.join("\n"), "utf-8");
  console.log(`\nОтчёт сохранён: ${reportPath}`);

  process.exit(failed > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
