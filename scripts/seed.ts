import bcrypt from "bcryptjs";
import { syncFittingCatalog } from "../lib/fitting/sync-catalog";
import { parseDimensionsCm } from "../lib/catalog/taxonomy";
import { catalogImagePath } from "../lib/artwork-image";
import { db, schema } from "../lib/db";
import { artistProfiles, artworkReports, artworks, submissions, users } from "../lib/db/schema";

const catalog = [
  {
    slug: "tishina-posle-dozhdya",
    title: "Тишина после дождя",
    artist: "Елена Воробьёва",
    year: 2025,
    medium: "Масло, холст",
    dimensions: "120 × 90 см",
    price: 248000,
    category: "Пейзаж",
    color: "Зелёный",
    subject: "Природа",
    artworkType: "Живопись",
    inventory: "ARTRU-2025-0147",
    certificate: "CERT-ARTRU-2025-0147-A",
    imageUrl: catalogImagePath("tishina-posle-dozhdya"),
    description:
      "Спокойный пейзаж после ливня — мягкая палитра и глубина пространства.",
  },
  {
    slug: "gorodskoy-ritm",
    title: "Городской ритм",
    artist: "Марк Степанов",
    year: 2024,
    medium: "Акрил",
    dimensions: "80 × 60 см",
    price: 96500,
    category: "Абстракция",
    color: "Синий",
    subject: "Город",
    artworkType: "Живопись",
    inventory: "ARTRU-2024-0892",
    certificate: "CERT-ARTRU-2024-0892-A",
    imageUrl: catalogImagePath("gorodskoy-ritm"),
    description: "Динамичная абстракция в холодной гамме — урбанистическая энергия.",
  },
  {
    slug: "sad-v-poldien",
    title: "Сад в полдень",
    artist: "Анна Ким",
    year: 2025,
    medium: "Масло",
    dimensions: "70 × 50 см",
    price: 72000,
    category: "Пейзаж",
    color: "Зелёный",
    subject: "Природа",
    artworkType: "Живопись",
    inventory: "ARTRU-2025-0203",
    certificate: "CERT-ARTRU-2025-0203-A",
    imageUrl: catalogImagePath("sad-v-poldien"),
    description: "Светлый садовый мотив — импрессионистическая манера письма.",
  },
  {
    slug: "nochnoy-bereg",
    title: "Ночной берег",
    artist: "Дмитрий Орлов",
    year: 2024,
    medium: "Пастель на бумаге",
    dimensions: "60 × 45 см",
    price: 54000,
    category: "Пейзаж",
    color: "Синий",
    subject: "Море",
    artworkType: "Пастель",
    inventory: "ARTRU-2024-1104",
    certificate: "CERT-ARTRU-2024-1104-A",
    imageUrl: catalogImagePath("nochnoy-bereg"),
    description: "Прибрежный пейзаж в сумерках, выразительная фактура пастели.",
  },
  {
    slug: "krasnaya-geometriya",
    title: "Красная геометрия",
    artist: "Ольга Нестерова",
    year: 2023,
    medium: "Масло, холст",
    dimensions: "100 × 100 см",
    price: 185000,
    category: "Абстракция",
    color: "Красный",
    subject: "Геометрия",
    artworkType: "Живопись",
    inventory: "ARTRU-2023-0441",
    imageUrl: catalogImagePath("krasnaya-geometriya"),
    description: "Конструктивистская композиция с акцентом на красный.",
  },
  {
    slug: "portret-v-siney-komnate",
    title: "Портрет в синей комнате",
    artist: "Игорь Левин",
    year: 2024,
    medium: "Масло",
    dimensions: "90 × 70 см",
    price: 156000,
    category: "Портрет",
    color: "Синий",
    subject: "Человек",
    artworkType: "Живопись",
    inventory: "ARTRU-2024-0550",
    imageUrl: catalogImagePath("portret-v-siney-komnate"),
    description: "Современный портрет с выразительным цветовым решением.",
  },
  {
    slug: "zimniy-les",
    title: "Зимний лес",
    artist: "Светлана Панова",
    year: 2022,
    medium: "Масло",
    dimensions: "110 × 80 см",
    price: 132000,
    category: "Пейзаж",
    color: "Белый",
    subject: "Природа",
    artworkType: "Живопись",
    inventory: "ARTRU-2022-0312",
    imageUrl: catalogImagePath("zimniy-les"),
    description: "Монохромный лесной пейзаж с тонкой работой света.",
  },
  {
    slug: "tsvetochek",
    title: "Натюрморт с цветами",
    artist: "Мария Руднева",
    year: 2025,
    medium: "Акрил",
    dimensions: "50 × 40 см",
    price: 48000,
    category: "Натюрморт",
    color: "Розовый",
    subject: "Цветы",
    artworkType: "Акварель",
    inventory: "ARTRU-2025-0088",
    imageUrl: catalogImagePath("tsvetochek"),
    description: "Лёгкий натюрморт для жилого интерьера.",
  },
];

function sampleReport(art: (typeof catalog)[0]) {
  const { widthCm, heightCm } = parseDimensionsCm(art.dimensions);
  return {
    provenanceJson: JSON.stringify([
      { date: `${art.year}-01`, event: "Создание работы", place: "Мастерская художника" },
      { date: `${art.year}-06`, event: "Экспертиза ARTRU", place: "Москва" },
    ]),
    conditionJson: JSON.stringify({
      overall: "Отличное",
      surface: "Без дефектов, лаковый слой равномерный",
      reverse: "Холст натянут равномерно, маркировка ARTRU",
      frame: "Подрамник галерейный",
      uv: "Ретушь не обнаружена",
    }),
    photosJson: JSON.stringify([
      { label: "Лицевая сторона", kind: "front", url: art.imageUrl },
      { label: "Оборот", kind: "back", url: art.imageUrl },
      { label: "Торец", kind: "edge", url: art.imageUrl },
    ]),
    canvasJson: JSON.stringify({
      widthCm,
      heightCm,
      canvasType: art.medium.toLowerCase().includes("холст") ? "Холст" : "Бумага",
      frameIncluded: false,
    }),
    inspectorNote:
      "Отчёт подготовлен лабораторией ARTRU на основании экспертизы и материалов художника.",
  };
}

async function main() {
  console.log("Seeding database…");
  await db.delete(schema.orderItems);
  await db.delete(schema.orders);
  await db.delete(schema.cartItems);
  await db.delete(schema.favorites);
  await db.delete(artworkReports);
  await db.delete(submissions);
  await db.delete(artworks);
  await db.delete(artistProfiles);
  await db.delete(users);

  const hash = await bcrypt.hash("demo1234", 10);
  const adminId = crypto.randomUUID();
  const artistUserId = crypto.randomUUID();
  const artistProfileId = crypto.randomUUID();

  await db.insert(users).values([
    {
      email: "demo@artru.gallery",
      passwordHash: hash,
      name: "Демо Покупатель",
      role: "customer",
    },
    {
      id: adminId,
      email: "admin@artru.gallery",
      passwordHash: hash,
      name: "Администратор ARTRU",
      role: "admin",
    },
    {
      id: artistUserId,
      email: "artist@artru.gallery",
      passwordHash: hash,
      name: "Елена Воробьёва",
      role: "artist",
    },
    {
      email: "designer@artru.gallery",
      passwordHash: hash,
      name: "Дизайнер ARTRU",
      role: "designer",
    },
  ]);

  await db.insert(artistProfiles).values({
    id: artistProfileId,
    userId: artistUserId,
    pseudonym: "Елена Воробьёва",
    slug: "elena-vorobyova",
    bio: "Живописец, работает с пейзажем и городской средой. Участник групповых выставок в Москве и Казани.",
    city: "Москва",
  });

  const artworkRows = catalog.map((a) => {
    const { widthCm, heightCm } = parseDimensionsCm(a.dimensions);
    return {
      ...a,
      id: crypto.randomUUID(),
      widthCm,
      heightCm,
      artistProfileId: a.artist === "Елена Воробьёва" ? artistProfileId : null,
    };
  });

  await db.insert(artworks).values(artworkRows);

  for (const art of artworkRows) {
    const cat = catalog.find((c) => c.slug === art.slug)!;
    await db.insert(artworkReports).values({
      artworkId: art.id,
      ...sampleReport(cat),
    });
  }

  console.log(`Inserted ${catalog.length} artworks, reports, admin & artist accounts.`);
  const synced = await syncFittingCatalog();
  console.log(`Fitting catalog synced (${synced} items).`);
  console.log("Customer: demo@artru.gallery / demo1234");
  console.log("Artist:   artist@artru.gallery / demo1234");
  console.log("Admin:    admin@artru.gallery / demo1234");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
