const BASE = import.meta.env.BASE_URL;

// ── Helpers ──────────────────────────────────────────────────────────────────

async function safeFetch<T>(url: string, label: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${label}: HTTP ${res.status}`);
  return res.json() as Promise<T>;
}

// ── Quran (fully offline — data bundled in /public/quran/) ─────────────────

export async function fetchSurahs(): Promise<any[]> {
  return safeFetch<any[]>(`${BASE}quran/surahs.json`, 'fetchSurahs');
}

export async function fetchSurah(number: number): Promise<[any, any]> {
  const data = await safeFetch<{ arabic: any; english: any }>(
    `${BASE}quran/surahs/${number}.json`,
    `fetchSurah(${number})`
  );
  // Return same shape the surah reader expects: [arabic, english]
  return [data.arabic, data.english];
}

// ── Thematic index (ayah themes) ────────────────────────────────────────────

export interface AyahTheme {
  theme: string;
  ayahFrom: number;
  ayahTo: number;
  keywords: string;
  totalAyahs: number;
  page: number;
}

export interface ThemesIndexEntry {
  surahNumber: number;
  count: number;
}

export async function fetchThemesIndex(): Promise<ThemesIndexEntry[]> {
  return safeFetch<ThemesIndexEntry[]>(`${BASE}quran/themes/index.json`, 'fetchThemesIndex');
}

export async function fetchSurahThemes(surahNumber: number): Promise<AyahTheme[]> {
  return safeFetch<AyahTheme[]>(
    `${BASE}quran/themes/${surahNumber}.json`,
    `fetchSurahThemes(${surahNumber})`
  );
}

// ── Audio (external — reciters list only, actual MP3 streams are CDN URLs) ──

export async function fetchReciters(): Promise<any[]> {
  const data = await safeFetch<{ reciters: any[] }>(
    'https://mp3quran.net/api/v3/reciters?language=ar',
    'fetchReciters'
  );
  return data.reciters ?? [];
}

// ── Hadith (hadeethenc.com — no API key required) ──────────────────────────

export async function fetchHadithCategories(): Promise<any> {
  return safeFetch<any>(
    'https://hadeethenc.com/api/v1/categories/roots/?language=ar',
    'fetchHadithCategories'
  );
}

export async function fetchHadiths(categoryId: string, page = 1): Promise<any> {
  return safeFetch<any>(
    `https://hadeethenc.com/api/v1/hadeeths/list/?language=ar&category_id=${encodeURIComponent(categoryId)}&per_page=20&page=${page}`,
    'fetchHadiths'
  );
}

export async function fetchHadithDetail(id: string): Promise<any> {
  return safeFetch<any>(
    `https://hadeethenc.com/api/v1/hadeeths/one/?language=ar&id=${encodeURIComponent(id)}`,
    'fetchHadithDetail'
  );
}

export async function searchHadiths(query: string): Promise<any> {
  return safeFetch<any>(
    `https://hadeethenc.com/api/v1/hadeeths/search/?language=ar&q=${encodeURIComponent(query)}&per_page=20`,
    'searchHadiths'
  );
}
