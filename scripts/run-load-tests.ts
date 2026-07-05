/**
 * Нагрузочное тестирование ARTRU Gallery.
 *
 * Запуск:
 *   npx tsx scripts/run-load-tests.ts
 *   npx tsx scripts/run-load-tests.ts --base=http://localhost:3000 --duration=20 --concurrency=25
 */
import fs from "fs";
import path from "path";

const BASE = getArg("base", "http://localhost:3000");
const FITTING = getArg("fitting", "http://127.0.0.1:8000");
const DURATION_SEC = Number(getArg("duration", "15"));
const CONCURRENCY_LEVELS = getArg("concurrency", "10,25,50")
  .split(",")
  .map((s) => Number(s.trim()))
  .filter((n) => n > 0);

function getArg(name: string, fallback: string) {
  const pref = `--${name}=`;
  return process.argv.find((a) => a.startsWith(pref))?.slice(pref.length) ?? fallback;
}

type Scenario = {
  id: string;
  name: string;
  method: "GET" | "POST";
  url: string;
  weight?: number;
};

type RequestResult = {
  ok: boolean;
  status: number;
  durationMs: number;
  error?: string;
};

type ScenarioStats = {
  scenario: Scenario;
  concurrency: number;
  durationSec: number;
  total: number;
  success: number;
  failed: number;
  rps: number;
  statusCodes: Record<number, number>;
  latency: { min: number; max: number; avg: number; p50: number; p95: number; p99: number };
};

const SCENARIOS: Scenario[] = [
  { id: "home", name: "Главная /", method: "GET", url: `${BASE}/` },
  { id: "catalog", name: "Каталог /catalog", method: "GET", url: `${BASE}/catalog` },
  { id: "catalog-filter", name: "Каталог с фильтром", method: "GET", url: `${BASE}/catalog?genre=Пейзаж&sort=price-asc` },
  { id: "artwork", name: "Карточка работы", method: "GET", url: `${BASE}/artwork/tishina-posle-dozhdya` },
  { id: "api-artworks", name: "API каталог JSON", method: "GET", url: `${BASE}/api/artworks` },
  { id: "api-pdf", name: "PDF-отчёт", method: "GET", url: `${BASE}/api/artworks/tishina-posle-dozhdya/report` },
  { id: "fitting-proxy", name: "Прокси примерочной", method: "GET", url: `${BASE}/api/fitting/health` },
  { id: "fitting-direct", name: "FastAPI health", method: "GET", url: `${FITTING}/api/health` },
];

function percentile(sorted: number[], p: number) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

async function singleRequest(scenario: Scenario): Promise<RequestResult> {
  const start = performance.now();
  try {
    const res = await fetch(scenario.url, {
      method: scenario.method,
      signal: AbortSignal.timeout(60000),
    });
    const durationMs = performance.now() - start;
    return { ok: res.status >= 200 && res.status < 400, status: res.status, durationMs };
  } catch (e) {
    return {
      ok: false,
      status: 0,
      durationMs: performance.now() - start,
      error: e instanceof Error ? e.message : String(e),
    };
  }
}

async function worker(
  scenario: Scenario,
  stopAt: number,
  results: RequestResult[],
  onResult: () => void,
) {
  while (Date.now() < stopAt) {
    const r = await singleRequest(scenario);
    results.push(r);
    onResult();
  }
}

async function runScenario(scenario: Scenario, concurrency: number, durationSec: number): Promise<ScenarioStats> {
  const results: RequestResult[] = [];
  const stopAt = Date.now() + durationSec * 1000;
  const started = performance.now();

  let completed = 0;
  const workers = Array.from({ length: concurrency }, () =>
    worker(scenario, stopAt, results, () => {
      completed++;
      if (completed % 50 === 0) process.stdout.write(".");
    }),
  );

  await Promise.all(workers);
  process.stdout.write("\n");

  const elapsedSec = (performance.now() - started) / 1000;
  const durations = results.map((r) => r.durationMs).sort((a, b) => a - b);
  const success = results.filter((r) => r.ok).length;
  const failed = results.length - success;
  const statusCodes: Record<number, number> = {};
  for (const r of results) {
    statusCodes[r.status] = (statusCodes[r.status] ?? 0) + 1;
  }

  return {
    scenario,
    concurrency,
    durationSec,
    total: results.length,
    success,
    failed,
    rps: results.length / elapsedSec,
    statusCodes,
    latency: {
      min: durations[0] ?? 0,
      max: durations[durations.length - 1] ?? 0,
      avg: durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0,
      p50: percentile(durations, 50),
      p95: percentile(durations, 95),
      p99: percentile(durations, 99),
    },
  };
}

function gradeRps(scenarioId: string, rps: number) {
  const thresholds: Record<string, number> = {
    home: 20,
    catalog: 15,
    "catalog-filter": 12,
    artwork: 15,
    "api-artworks": 30,
    "api-pdf": 5,
    "fitting-proxy": 40,
    "fitting-direct": 80,
  };
  const min = thresholds[scenarioId] ?? 10;
  if (rps >= min * 1.5) return "отлично";
  if (rps >= min) return "норма";
  if (rps >= min * 0.5) return "снижено";
  return "критично";
}

function gradeLatency(p95: number, scenarioId: string) {
  const heavy = scenarioId === "api-pdf";
  const warn = heavy ? 3000 : 1500;
  const bad = heavy ? 8000 : 3000;
  if (p95 <= warn) return "норма";
  if (p95 <= bad) return "повышено";
  return "критично";
}

async function warmup() {
  console.log("Прогрев сервера...");
  for (const s of SCENARIOS.slice(0, 4)) {
    await singleRequest(s);
  }
}

async function checkServer() {
  for (let i = 0; i < 3; i++) {
    try {
      const res = await fetch(BASE, { signal: AbortSignal.timeout(30000) });
      if (res.status < 500) return true;
    } catch {
      await new Promise((r) => setTimeout(r, 2000));
    }
  }
  return false;
}

function formatMs(n: number) {
  return `${Math.round(n)} ms`;
}

async function main() {
  console.log("ARTRU Gallery — нагрузочное тестирование");
  console.log(`Base: ${BASE}  |  Fitting: ${FITTING}`);
  console.log(`Длительность сценария: ${DURATION_SEC}s  |  Concurrency: ${CONCURRENCY_LEVELS.join(", ")}\n`);

  if (!(await checkServer())) {
    console.error(`Сервер недоступен: ${BASE}`);
    console.error("Запустите: npm run dev");
    process.exit(1);
  }

  await warmup();

  const allStats: ScenarioStats[] = [];

  for (const concurrency of CONCURRENCY_LEVELS) {
    console.log(`\n${"=".repeat(60)}`);
    console.log(`Уровень нагрузки: ${concurrency} одновременных пользователей`);
    console.log("=".repeat(60));

    for (const scenario of SCENARIOS) {
      process.stdout.write(`  ${scenario.name} ... `);
      const stats = await runScenario(scenario, concurrency, DURATION_SEC);
      allStats.push(stats);

      const errRate = stats.total ? ((stats.failed / stats.total) * 100).toFixed(1) : "0";
      console.log(
        `RPS ${stats.rps.toFixed(1)} | ok ${stats.success}/${stats.total} (${errRate}% err) | ` +
          `p50 ${formatMs(stats.latency.p50)} p95 ${formatMs(stats.latency.p95)}`,
      );
    }
  }

  const reportPath = path.join(process.cwd(), "docs", "load-test-report.md");
  const now = new Date().toISOString().slice(0, 19).replace("T", " ");

  const lines = [
    "# Отчёт нагрузочного тестирования ARTRU Gallery",
    "",
    `**Дата:** ${now}`,
    `**Base URL:** ${BASE}`,
    `**Fitting URL:** ${FITTING}`,
    `**Длительность на сценарий:** ${DURATION_SEC} с`,
    `**Уровни concurrency:** ${CONCURRENCY_LEVELS.join(", ")}`,
    "",
    "## Методика",
    "",
    "- Инструмент: `scripts/run-load-tests.ts` (пул воркеров, fetch API)",
    "- Каждый воркер непрерывно отправляет запросы в течение заданного времени",
    "- Метрики: RPS, error rate, latency min/avg/p50/p95/p99",
    "- Сценарии: главная, каталог, карточка, API, PDF, прокси примерочной",
    "",
    "## Сводка по максимальной нагрузке",
    "",
  ];

  const maxConcurrency = Math.max(...CONCURRENCY_LEVELS);
  const peak = allStats.filter((s) => s.concurrency === maxConcurrency);

  lines.push("| Сценарий | RPS | Успех | Ошибки | p50 | p95 | p99 | Оценка |");
  lines.push("|----------|-----|-------|--------|-----|-----|-----|--------|");

  for (const s of peak) {
    const err = s.total ? ((s.failed / s.total) * 100).toFixed(1) + "%" : "0%";
    const rpsGrade = gradeRps(s.scenario.id, s.rps);
    const latGrade = gradeLatency(s.latency.p95, s.scenario.id);
    const grade = s.failed / s.total > 0.05 ? "❌ ошибки" : latGrade === "критично" || rpsGrade === "критично" ? "⚠️" : "✅";
    lines.push(
      `| ${s.scenario.name} | ${s.rps.toFixed(1)} | ${s.success}/${s.total} | ${err} | ${formatMs(s.latency.p50)} | ${formatMs(s.latency.p95)} | ${formatMs(s.latency.p99)} | ${grade} |`,
    );
  }

  lines.push("", "## Детализация по уровням нагрузки", "");

  for (const c of CONCURRENCY_LEVELS) {
    lines.push(`### Concurrency = ${c}`, "");
    lines.push("| Сценарий | Запросов | RPS | p95 | Коды ответов |");
    lines.push("|----------|----------|-----|-----|--------------|");
    for (const s of allStats.filter((x) => x.concurrency === c)) {
      const codes = Object.entries(s.statusCodes)
        .map(([code, n]) => `${code}:${n}`)
        .join(", ");
      lines.push(
        `| ${s.scenario.name} | ${s.total} | ${s.rps.toFixed(1)} | ${formatMs(s.latency.p95)} | ${codes || "—"} |`,
      );
    }
    lines.push("");
  }

  const totalRequests = allStats.reduce((a, s) => a + s.total, 0);
  const totalFailed = allStats.reduce((a, s) => a + s.failed, 0);
  const peakRps = peak.reduce((a, s) => a + s.rps, 0);

  lines.push(
    "## Выводы",
    "",
    `- Всего выполнено запросов: **${totalRequests}**`,
    `- Общий процент ошибок: **${totalRequests ? ((totalFailed / totalRequests) * 100).toFixed(2) : 0}%**`,
    `- Суммарный RPS при ${maxConcurrency} пользователях (все сценарии): **~${peakRps.toFixed(0)} req/s**`,
    "",
    "### Интерпретация для ВКР",
    "",
    "- **SSR-страницы** (главная, каталог) — основная нагрузка на Next.js и SQLite",
    "- **PDF-отчёт** — самый тяжёлый endpoint (генерация pdfkit на лету)",
    "- **Примерочная** — FastAPI выдерживает health-check с высоким RPS; рендер OpenCV тестируется отдельно",
    "- Для MVP нагрузка **до 50 одновременных пользователей** считается приемлемой при p95 < 3 с",
    "",
    "## Повторный запуск",
    "",
    "```bash",
    "npm run dev",
    "npm run fitting",
    "npm run test:load",
    "# или:",
    `npx tsx scripts/run-load-tests.ts --base=${BASE} --duration=20 --concurrency=10,25,50`,
    "```",
    "",
  );

  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  fs.writeFileSync(reportPath, lines.join("\n"), "utf-8");

  console.log("\n" + "=".repeat(60));
  console.log(`Всего запросов: ${totalRequests}, ошибок: ${totalFailed}`);
  console.log(`Отчёт: ${reportPath}`);
  console.log("=".repeat(60));

  const peakFailures = peak.filter((s) => s.failed / s.total > 0.05);
  process.exit(peakFailures.length > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
