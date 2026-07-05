import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "..", "public", "images", "catalog");

const items = [
  { slug: "tishina-posle-dozhdya", title: "Тишина после дождя", bg: "#3d5a45", accent: "#8fbc8f" },
  { slug: "gorodskoy-ritm", title: "Городской ритм", bg: "#2c3e6b", accent: "#c084fc" },
  { slug: "sad-v-poldien", title: "Сад в полдень", bg: "#4a7c59", accent: "#fde68a" },
  { slug: "nochnoy-bereg", title: "Ночной берег", bg: "#1e3a5f", accent: "#60a5fa" },
  { slug: "krasnaya-geometriya", title: "Красная геометрия", bg: "#7f1d1d", accent: "#fca5a5" },
  { slug: "portret-v-siney-komnate", title: "Портрет в синей комнате", bg: "#1e40af", accent: "#93c5fd" },
  { slug: "zimniy-les", title: "Зимний лес", bg: "#475569", accent: "#e2e8f0" },
  { slug: "tsvetochek", title: "Натюрморт с цветами", bg: "#9d174d", accent: "#fbcfe8" },
];

function svg({ title, bg, accent }) {
  const safe = title.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000" role="img" aria-label="${safe}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${bg}"/>
      <stop offset="100%" stop-color="${accent}" stop-opacity="0.55"/>
    </linearGradient>
  </defs>
  <rect width="800" height="1000" fill="url(#g)"/>
  <rect x="60" y="80" width="680" height="760" rx="12" fill="${bg}" fill-opacity="0.35" stroke="${accent}" stroke-width="3"/>
  <circle cx="280" cy="320" r="72" fill="${accent}" fill-opacity="0.7"/>
  <rect x="420" y="240" width="220" height="180" rx="8" fill="${accent}" fill-opacity="0.45"/>
  <path d="M120 720 Q400 560 680 720 L680 820 L120 820 Z" fill="${accent}" fill-opacity="0.5"/>
  <text x="400" y="920" text-anchor="middle" fill="white" fill-opacity="0.9" font-family="Georgia, serif" font-size="30">${safe}</text>
</svg>`;
}

await fs.mkdir(OUT, { recursive: true });
for (const item of items) {
  await fs.writeFile(path.join(OUT, `${item.slug}.svg`), svg(item), "utf8");
}
console.log(`Generated ${items.length} catalog images in ${OUT}`);
