/* Shared cache and prefetch utilities for Mushaf page data + fonts.
   Imported by both surah.tsx (reader) and quran.tsx (list) so that
   prefetching started on surah-tap is already fulfilled by the time
   the reader component renders. */

export type WordEntry = { id: number; s: number; a: number; w: number; t: string };
export type PageLine  = { n: number; t: string; c: number; s?: number; w: WordEntry[] };
export type PageData  = { page: number; lines: PageLine[] };

export const pageDataCache: Record<number, PageData> = {};
export const fontLoadedPages = new Set<number>();
export let surahHeaderFontLoaded = false;

export function setSurahHeaderFontLoaded(v: boolean) {
  surahHeaderFontLoaded = v;
}

export function preloadSurahHeaderFont(base: string) {
  if (surahHeaderFontLoaded) return;
  const styleId = 'qcf-surah-header-font';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `@font-face { font-family: "QCF_SurahHeader"; src: url("${base}quran/fonts/QCF_SurahHeader_COLOR-Regular.woff2") format("woff2"); font-display: block; }`;
    document.head.appendChild(style);
  }
  document.fonts.load('80px "QCF_SurahHeader"')
    .then(() => { surahHeaderFontLoaded = true; })
    .catch(() => { surahHeaderFontLoaded = true; });
}

export function preloadFont(p: number, base: string) {
  if (p < 1 || p > 604) return;
  if (fontLoadedPages.has(p)) return;
  const fontName = `qpc-p${p}`;
  const styleId  = `qpc-font-${p}`;
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `@font-face { font-family: "${fontName}"; src: url("${base}quran/fonts/p${p}.woff2") format("woff2"); font-display: block; }`;
    document.head.appendChild(style);
  }
  document.fonts.load(`32px "${fontName}"`).then(() => { fontLoadedPages.add(p); }).catch(() => {});
}

export function prefetchPage(pageNum: number, base: string) {
  if (pageNum < 1 || pageNum > 604) return;

  if (!pageDataCache[pageNum]) {
    fetch(`${base}quran/pages/p${pageNum}.json`)
      .then(r => r.json())
      .then((d: PageData) => { pageDataCache[pageNum] = d; })
      .catch(() => {});
  }

  preloadFont(pageNum, base);
}
