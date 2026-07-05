export const GENRES = [
  "Пейзаж",
  "Абстракция",
  "Портрет",
  "Натюрморт",
  "Городской пейзаж",
  "Анималистика",
  "Марина",
] as const;

export const COLORS = [
  "Красный",
  "Синий",
  "Зелёный",
  "Жёлтый",
  "Оранжевый",
  "Фиолетовый",
  "Белый",
  "Чёрный",
  "Коричневый",
  "Серый",
  "Бежевый",
  "Розовый",
  "Золотой",
  "Мультicolor",
  "Нейтральный",
] as const;

export const SUBJECTS = [
  "Природа",
  "Город",
  "Человек",
  "Животные",
  "Море",
  "Цветы",
  "Интерьер",
  "Геометрия",
  "Фантазия",
  "Архитектура",
] as const;

export const ARTWORK_TYPES = [
  "Живопись",
  "Графика",
  "Коллаж",
  "Фотография",
  "Смешанная техника",
  "Пастель",
  "Акварель",
] as const;

export type Genre = (typeof GENRES)[number];
export type ArtworkColor = (typeof COLORS)[number];
export type Subject = (typeof SUBJECTS)[number];
export type ArtworkType = (typeof ARTWORK_TYPES)[number];

export function parseDimensionsCm(dimensions: string): { widthCm: number; heightCm: number } {
  const nums = dimensions.match(/\d+/g)?.map(Number) ?? [];
  return {
    widthCm: nums[0] ?? 0,
    heightCm: nums[1] ?? 0,
  };
}

export function dimensionsLabel(w: number, h: number, d?: number | null): string {
  return d ? `${w} × ${h} × ${d} см` : `${w} × ${h} см`;
}
