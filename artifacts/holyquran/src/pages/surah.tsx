// surah.tsx — عارض مصحف أفقي مع قائمة آيات سياقية
import React, {
  useState, useEffect, useLayoutEffect, useRef, useCallback,
} from 'react';
import { useParams, useLocation, Link } from 'wouter';
import { toArabicNumerals } from '@/lib/hijri';
import {
  ChevronLeft, X,
  Play, Pause,
  AlignJustify, BookOpen, Globe, ImageDown,
  ChevronDown, Check, Bookmark, Share2, Search,
  GraduationCap,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { fetchSurah } from '@/lib/api';
import {
  pageDataCache, fontLoadedPages,
  preloadFont as sharedPreloadFont,
  preloadSurahHeaderFont as sharedPreloadSurahHeaderFont,
  prefetchPage,
  type PageData, type PageLine, type WordEntry,
} from '@/lib/page-prefetch';
import AyahActionMenu, {
  AyahMiniPlayer,
  EVERYAYAH_RECITERS,
  ayahUrl,
  type ArabicAyah,
  type EnglishAyah,
  type PlayingAyah,
} from '@/components/ayah-action-menu';
import ShareChoiceSheet from '@/components/share-choice-sheet';
import { toPng } from 'html-to-image';
import {
  MemorizationSetup,
  MemorizationPlayer,
  type MemorizationConfig,
} from '@/components/memorization';

/* ── Design tokens ─────────────────────────────────────────────────────── */
import { READING_THEMES, READING_THEME_ORDER, getReadingTheme, type ReadingTheme } from '@/lib/reading-themes';

const SPEEDS = [0.75, 1, 1.25, 1.5, 2];

/* ── Surah start pages ────────────────────────────────────────────────── */
const SURAH_START: Record<number, number> = {
  1:1,2:2,3:50,4:77,5:106,6:128,7:151,8:177,9:187,10:208,
  11:221,12:235,13:249,14:255,15:262,16:267,17:282,18:293,19:305,20:312,
  21:322,22:332,23:342,24:350,25:359,26:367,27:377,28:385,29:396,30:404,
  31:411,32:415,33:418,34:428,35:434,36:440,37:446,38:453,39:458,40:467,
  41:477,42:483,43:489,44:496,45:499,46:502,47:507,48:511,49:515,50:518,
  51:520,52:523,53:526,54:528,55:531,56:534,57:537,58:542,59:545,60:549,
  61:551,62:553,63:554,64:556,65:558,66:560,67:562,68:564,69:566,70:568,
  71:570,72:572,73:574,74:575,75:577,76:578,77:580,78:582,79:583,80:585,
  81:586,82:587,83:587,84:589,85:590,86:591,87:591,88:592,89:593,90:594,
  91:595,92:595,93:596,94:596,95:597,96:597,97:598,98:598,99:599,100:599,
  101:600,102:600,103:601,104:601,105:601,106:602,107:602,108:602,109:603,
  110:603,111:603,112:604,113:604,114:604,
};

/* page → surah
   Fix: multiple short surahs share the same start page (e.g. surahs 91 & 92
   both start on page 595). Rule: the START page belongs to the FIRST (lowest)
   surah that begins there; subsequent pages in a surah's range overwrite freely. */
const PAGE_SURAH: Record<number, number> = {};
for (let s = 1; s <= 114; s++) {
  const start = SURAH_START[s];
  const end   = s < 114 ? SURAH_START[s + 1] - 1 : 604;
  /* Claim the start page only if not already claimed by an earlier surah */
  if (!PAGE_SURAH[start]) PAGE_SURAH[start] = s;
  /* Pages strictly after start can be overwritten (they belong to this surah) */
  for (let p = start + 1; p <= end; p++) PAGE_SURAH[p] = s;
}

const SURAH_NAMES: Record<number, string> = {
  1:'الفاتحة',2:'البقرة',3:'آل عمران',4:'النساء',5:'المائدة',
  6:'الأنعام',7:'الأعراف',8:'الأنفال',9:'التوبة',10:'يونس',
  11:'هود',12:'يوسف',13:'الرعد',14:'إبراهيم',15:'الحجر',
  16:'النحل',17:'الإسراء',18:'الكهف',19:'مريم',20:'طه',
  21:'الأنبياء',22:'الحج',23:'المؤمنون',24:'النور',25:'الفرقان',
  26:'الشعراء',27:'النمل',28:'القصص',29:'العنكبوت',30:'الروم',
  31:'لقمان',32:'السجدة',33:'الأحزاب',34:'سبأ',35:'فاطر',
  36:'يس',37:'الصافات',38:'ص',39:'الزمر',40:'غافر',
  41:'فصلت',42:'الشورى',43:'الزخرف',44:'الدخان',45:'الجاثية',
  46:'الأحقاف',47:'محمد',48:'الفتح',49:'الحجرات',50:'ق',
  51:'الذاريات',52:'الطور',53:'النجم',54:'القمر',55:'الرحمن',
  56:'الواقعة',57:'الحديد',58:'المجادلة',59:'الحشر',60:'الممتحنة',
  61:'الصف',62:'الجمعة',63:'المنافقون',64:'التغابن',65:'الطلاق',
  66:'التحريم',67:'الملك',68:'القلم',69:'الحاقة',70:'المعارج',
  71:'نوح',72:'الجن',73:'المزمل',74:'المدثر',75:'القيامة',
  76:'الإنسان',77:'المرسلات',78:'النبأ',79:'النازعات',80:'عبس',
  81:'التكوير',82:'الانفطار',83:'المطففين',84:'الانشقاق',85:'البروج',
  86:'الطارق',87:'الأعلى',88:'الغاشية',89:'الفجر',90:'البلد',
  91:'الشمس',92:'الليل',93:'الضحى',94:'الشرح',95:'التين',
  96:'العلق',97:'القدر',98:'البينة',99:'الزلزلة',100:'العاديات',
  101:'القارعة',102:'التكاثر',103:'العصر',104:'الهمزة',105:'الفيل',
  106:'قريش',107:'الماعون',108:'الكوثر',109:'الكافرون',110:'النصر',
  111:'المسد',112:'الإخلاص',113:'الفلق',114:'الناس',
};

const JUZ_NAMES: Record<number, string> = {
  1:'الجزء الأول',2:'الجزء الثاني',3:'الجزء الثالث',4:'الجزء الرابع',
  5:'الجزء الخامس',6:'الجزء السادس',7:'الجزء السابع',8:'الجزء الثامن',
  9:'الجزء التاسع',10:'الجزء العاشر',11:'الجزء الحادي عشر',
  12:'الجزء الثاني عشر',13:'الجزء الثالث عشر',14:'الجزء الرابع عشر',
  15:'الجزء الخامس عشر',16:'الجزء السادس عشر',17:'الجزء السابع عشر',
  18:'الجزء الثامن عشر',19:'الجزء التاسع عشر',20:'الجزء العشرون',
  21:'الجزء الحادي والعشرون',22:'الجزء الثاني والعشرون',
  23:'الجزء الثالث والعشرون',24:'الجزء الرابع والعشرون',
  25:'الجزء الخامس والعشرون',26:'الجزء السادس والعشرون',
  27:'الجزء السابع والعشرون',28:'الجزء الثامن والعشرون',
  29:'الجزء التاسع والعشرون',30:'الجزء الثلاثون',
};

const TOTAL_PAGES = 604;
const WINDOW = 20;

/* ── Font preload helper — wraps shared utility with local BASE_URL ──── */
function preloadFont(p: number) {
  sharedPreloadFont(p, import.meta.env.BASE_URL);
}

/* ── Surah-header decorative banner (KFGQPC QCF_SurahHeader_COLOR) ──────
   Each surah's ornamental name-banner is a single colored glyph baked
   into this font. Rendering it at the same font-size/line-height as a
   regular ayah line makes the banner occupy exactly one Mushaf line-slot,
   so the page's even line-spacing (justify-content: space-evenly) places
   it with the *same* gap as every other line — matching the printed
   Mushaf — without any extra margin/padding hacks that would otherwise
   throw off the spacing of the surrounding ayah lines. */
const SURAH_HEADER_GLYPH: Record<number, string> = {
  1:"ﱅ", 2:"ﱆ", 3:"ﱇ", 4:"ﱊ", 5:"ﱋ", 6:"ﱎ",
  7:"ﱏ", 8:"ﱑ", 9:"ﱒ", 10:"ﱓ", 11:"ﱕ", 12:"ﱖ",
  13:"ﱘ", 14:"ﱚ", 15:"ﱛ", 16:"ﱜ", 17:"ﱝ", 18:"ﱞ",
  19:"ﱡ", 20:"ﱢ", 21:"ﱤ", 22:"ﭑ", 23:"ﭒ", 24:"ﭔ",
  25:"ﭕ", 26:"ﭗ", 27:"ﭘ", 28:"ﭚ", 29:"ﭛ", 30:"ﭝ",
  31:"ﭞ", 32:"ﭠ", 33:"ﭡ", 34:"ﭣ", 35:"ﭤ", 36:"ﭦ",
  37:"ﭧ", 38:"ﭩ", 39:"ﭪ", 40:"ﭬ", 41:"ﭭ", 42:"ﭯ",
  43:"ﭰ", 44:"ﭲ", 45:"ﭳ", 46:"ﭵ", 47:"ﭶ", 48:"ﭸ",
  49:"ﭹ", 50:"ﭻ", 51:"ﭼ", 52:"ﭾ", 53:"ﭿ", 54:"ﮁ",
  55:"ﮂ", 56:"ﮄ", 57:"ﮅ", 58:"ﮇ", 59:"ﮈ", 60:"ﮊ",
  61:"ﮋ", 62:"ﮍ", 63:"ﮎ", 64:"ﮐ", 65:"ﮑ", 66:"ﮓ",
  67:"ﮔ", 68:"ﮖ", 69:"ﮗ", 70:"ﮙ", 71:"ﮚ", 72:"ﮜ",
  73:"ﮝ", 74:"ﮟ", 75:"ﮠ", 76:"ﮢ", 77:"ﮣ", 78:"ﮥ",
  79:"ﮦ", 80:"ﮨ", 81:"ﮩ", 82:"ﮫ", 83:"ﮬ", 84:"ﮮ",
  85:"ﮯ", 86:"ﮱ", 87:"﮲", 88:"﮴", 89:"﮵", 90:"﮷",
  91:"﮸", 92:"﮺", 93:"﮻", 94:"﮽", 95:"﮾", 96:"﯀",
  97:"﯁", 98:"ﯓ", 99:"ﯔ", 100:"ﯖ", 101:"ﯗ", 102:"ﯙ",
  103:"ﯚ", 104:"ﯜ", 105:"ﯝ", 106:"ﯟ", 107:"ﯠ", 108:"ﯢ",
  109:"ﯣ", 110:"ﯥ", 111:"ﯦ", 112:"ﯨ", 113:"ﯩ", 114:"ﯫ",
};

function preloadSurahHeaderFont() {
  sharedPreloadSurahHeaderFont(import.meta.env.BASE_URL);
}

/* ── SurahHeaderBanner — auto-scales glyph to fill container width ──────── */
function SurahHeaderBanner({ glyph }: { glyph: string }) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const spanRef      = React.useRef<HTMLSpanElement>(null);

  React.useLayoutEffect(() => {
    const container = containerRef.current;
    const span      = spanRef.current;
    if (!container || !span) return;

    /* Hide immediately so the fallback-font distortion never shows */
    span.style.opacity   = '0';
    span.style.fontSize  = '80px';
    span.style.transform = '';

    const measure = () => {
      const cw = container.offsetWidth;
      const sw = span.offsetWidth;
      if (sw > 0 && cw > 0) {
        const scale = cw / sw;
        span.style.transform       = `scaleX(${scale})`;
        span.style.transformOrigin = 'center top';
      }
      /* Fade in only after correct scale is applied */
      span.style.transition = 'opacity 0.25s ease';
      span.style.opacity    = '1';
    };

    /* Wait specifically for QCF_SurahHeader at the rendered size.
       Falls back to document.fonts.ready, then to a timeout.       */
    const doMeasure = () => {
      if (document.fonts?.load) {
        document.fonts.load('80px "QCF_SurahHeader"')
          .then(measure)
          .catch(measure);
      } else if (document.fonts?.ready) {
        document.fonts.ready.then(measure);
      } else {
        setTimeout(measure, 400);
      }
    };

    /* Run after the browser has painted the hidden span so offsetWidth
       is computed before the async font wait. */
    requestAnimationFrame(doMeasure);
  }, [glyph]);

  return (
    <div ref={containerRef} style={{
      flexShrink: 0,
      width: '100%',
      margin: 0,
      lineHeight: 0,
      overflow: 'visible',
      textAlign: 'center',
    }}>
      <span ref={spanRef} style={{
        userSelect: 'none',
        fontFamily: '"QCF_SurahHeader", "Amiri", serif',
        fontSize: '80px',
        lineHeight: 0.75,
        color: '#152A3D',
        display: 'inline-block',
        transformOrigin: 'center top',
        opacity: 0,
      }}>{glyph}</span>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   FULL-QURAN SEARCH HELPERS
   ══════════════════════════════════════════════════════════════════════════ */
const DIAC_RE_S  = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
const DIAC_ONE_S = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
function normalizeArS(s: string) {
  return s.replace(DIAC_RE_S, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A');
}
function buildNormMapS(orig: string): { norm: string; map: number[] } {
  const map: number[] = [];
  let norm = '';
  for (let i = 0; i < orig.length; i++) {
    if (!DIAC_ONE_S.test(orig[i])) {
      norm += orig[i]
        .replace(/[\u0622\u0623\u0625\u0671]/, '\u0627')
        .replace(/\u0629/, '\u0647')
        .replace(/\u0649/, '\u064A');
      map.push(i);
    }
  }
  return { norm, map };
}

let fullQuranCache: any[] | null = null;
async function loadFullQuran(base: string): Promise<any[]> {
  if (fullQuranCache) return fullQuranCache;
  const res = await fetch(`${base}quran/arabic.json`);
  if (!res.ok) throw new Error(`loadFullQuran: HTTP ${res.status}`);
  const data: any[] = await res.json();
  fullQuranCache = data;
  return fullQuranCache;
}

/* ══════════════════════════════════════════════════════════════════════════
   SURAH DATA CACHE
   ══════════════════════════════════════════════════════════════════════════ */
const surahDataCache: Record<number, { arabic: ArabicAyah[]; english: EnglishAyah[] }> = {};

/* ══════════════════════════════════════════════════════════════════════════
   MAIN READER
   ══════════════════════════════════════════════════════════════════════════ */
export default function SurahReader() {
  const { surahNumber } = useParams<{ surahNumber: string }>();
  const [, navigate] = useLocation();
  const num = parseInt(surahNumber || '1', 10);

  const { setLastRead, markProgress, bookmarks, toggleBookmark, readingTheme, setReadingTheme } = useAppStore();
  const M = getReadingTheme(readingTheme);

  /* Resolve which page to open for a given surah.
     If a one-shot "jump to this exact page" flag was left by the ayah
     search (goToAyah, in quran.tsx), consume it now; otherwise fall back
     to the surah's normal start page.
     IMPORTANT: this must be called both on first mount AND whenever `num`
     changes while this component stays mounted (wouter re-uses the same
     route component across /quran/:surahNumber navigations — it does not
     remount). Previously this check lived only inside the useState lazy
     initializer below, which runs once per mount, so a search performed
     while already inside the reader left the flag stuck in sessionStorage
     — and the *next* fresh surah-list tap would wrongly jump to that old,
     unrelated page instead of the surah's real start page. */
  const resolveTargetPage = (surahNum: number): number => {
    const stored = sessionStorage.getItem('surahTargetPage');
    if (stored) {
      sessionStorage.removeItem('surahTargetPage');
      const p = parseInt(stored, 10);
      if (p >= 1 && p <= 604) return p;
    }
    return SURAH_START[surahNum] ?? 1;
  };

  const [currentPage, setCurrentPage] = useState(() => resolveTargetPage(num));
  const scrollRef = useRef<HTMLDivElement>(null);
  const pageRefs  = useRef<(HTMLDivElement | null)[]>([]);
  const isScrollingProgrammatically = useRef(false);
  const lastScrollTopRef = useRef(0);

  /* Track scroll container height so vertical pages fill the viewport */
  const [scrollContainerH, setScrollContainerH] = useState(0);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setScrollContainerH(entry.contentRect.height));
    ro.observe(el);
    setScrollContainerH(el.clientHeight);
    return () => ro.disconnect();
  }, []);
  const currentPageRef   = useRef(0);

  /* Velocity-based prefetch: fires as user scrolls in vertical mode */
  const handleVerticalScroll = useCallback(() => {
    if (scrollModeRef.current !== 'vertical') return;
    const el = scrollRef.current;
    if (!el) return;
    const st  = el.scrollTop;
    const dir = st > lastScrollTopRef.current ? 1 : -1;
    lastScrollTopRef.current = st;
    const base = import.meta.env.BASE_URL;
    const cp   = currentPageRef.current;
    /* Prefetch an extra 30 pages in the scroll direction */
    for (let d = 10; d <= 40; d++) prefetchPage(cp + dir * d, base);
  }, []);

  /* ── Scroll mode: horizontal (default) or vertical ───────────────── */
  const [scrollMode, setScrollMode] = useState<'horizontal' | 'vertical'>(() => {
    try { return (localStorage.getItem('quran-scroll-mode') as 'horizontal' | 'vertical') || 'horizontal'; }
    catch { return 'horizontal'; }
  });
  const scrollModeRef = useRef<'horizontal' | 'vertical'>(scrollMode);
  useEffect(() => { scrollModeRef.current = scrollMode; }, [scrollMode]);
  useEffect(() => { currentPageRef.current = currentPage; }, [currentPage]);

  const toggleScrollMode = useCallback(() => {
    setScrollMode(prev => {
      const next = prev === 'horizontal' ? 'vertical' : 'horizontal';
      try { localStorage.setItem('quran-scroll-mode', next); } catch {}
      /* re-snap after DOM updates to new layout */
      setTimeout(() => {
        const el = pageRefs.current[currentPage - 1];
        if (!el) return;
        isScrollingProgrammatically.current = true;
        if (next === 'vertical') {
          el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start', inline: 'nearest' });
        } else {
          el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, inline: 'start', block: 'nearest' });
        }
        setTimeout(() => { isScrollingProgrammatically.current = false; }, 150);
      }, 60);
      return next;
    });
  }, [currentPage]);

  /* ── snapToPage — instant scroll, RTL-safe, direction-aware ─────────
     Uses scrollIntoView which handles RTL coordinate math automatically.
     Always instant (no animation) so the user never sees pages sliding. */
  const snapToPage = useCallback((page: number) => {
    const el = pageRefs.current[page - 1];
    if (!el) return;
    isScrollingProgrammatically.current = true;
    if (scrollModeRef.current === 'vertical') {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, block: 'start', inline: 'nearest' });
    } else {
      el.scrollIntoView({ behavior: 'instant' as ScrollBehavior, inline: 'start', block: 'nearest' });
    }
    setTimeout(() => { isScrollingProgrammatically.current = false; }, 150);
  }, []);

  /* ── currentSurah: authoritative state, always correct ─────────────
     Initialised from the URL param `num`.
     Updated via useLayoutEffect when the URL changes (user picks a new
     surah from the list), and via useEffect when the user scrolls past
     a surah boundary.                                                   */
  const [currentSurah, setCurrentSurah] = useState<number>(num);

  /* Track the previous num so we can detect real URL changes */
  const prevNumRef = useRef<number>(num);

  /* On first mount: snap to the correct page BEFORE the browser paints
     so the user never sees a flash of page 1 (or any other wrong page). */
  useLayoutEffect(() => {
    snapToPage(currentPage);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* When the user selects a different surah from the list, `num` changes.
     Reset BOTH page and surah synchronously before the browser paints.   */
  useLayoutEffect(() => {
    if (prevNumRef.current === num) return;
    prevNumRef.current = num;
    const targetPage = resolveTargetPage(num);
    setCurrentSurah(num);
    setCurrentPage(targetPage);
    snapToPage(targetPage);
  }, [num]); // eslint-disable-line react-hooks/exhaustive-deps

  const setLastReadRef  = useRef(setLastRead);
  const markProgressRef = useRef(markProgress);
  useEffect(() => { setLastReadRef.current  = setLastRead;  }, [setLastRead]);
  useEffect(() => { markProgressRef.current = markProgress; }, [markProgress]);

  /* Runs when currentPage changes (scroll or programmatic jump).
     • Scrolls the correct page into view.
     • Detects surah boundary crossings while scrolling.
     • Updates URL (replace) when surah changes from scrolling.
     • Saves last-read & progress.                                        */
  useEffect(() => {
    /* 1. Snap to page instantly (no animation, RTL-safe). */
    snapToPage(currentPage);

    /* 2. Detect surah for this page.
          If we are exactly on the recorded start page of prevNumRef
          (e.g. the user just navigated here), keep prevNumRef — do NOT
          let shared start-pages override the intended surah.            */
    const rawSurahOfPage    = PAGE_SURAH[currentPage] ?? 1;
    const activeSurahStart  = SURAH_START[prevNumRef.current] ?? 0;
    const detectedSurah     = (currentPage === activeSurahStart)
      ? prevNumRef.current
      : rawSurahOfPage;

    /* 3. If scrolled into a new surah, update state + URL */
    if (detectedSurah !== prevNumRef.current) {
      prevNumRef.current = detectedSurah;
      setCurrentSurah(detectedSurah);
      navigate(`/quran/${detectedSurah}`, { replace: true });
    }

    /* 4. Persist reading position */
    setLastReadRef.current({ surahNumber: detectedSurah, ayahNumber: 1, page: currentPage });
    markProgressRef.current(detectedSurah, currentPage - (SURAH_START[detectedSurah] ?? 1));

    /* 5. Eagerly preload fonts + JSON data for nearby pages */
    for (let d = -5; d <= 25; d++) preloadFont(currentPage + d);
    for (let d = 1; d <= 25; d++) prefetchPage(currentPage + d, import.meta.env.BASE_URL);
  }, [currentPage]); // eslint-disable-line react-hooks/exhaustive-deps

  /* IntersectionObserver — updates currentPage as user scrolls */
  useEffect(() => {
    const observers: IntersectionObserver[] = [];
    pageRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            if (!isScrollingProgrammatically.current) {
              setCurrentPage(idx + 1);
            }
          }
        },
        { root: scrollRef.current, threshold: 0.5 }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach(o => o.disconnect());
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* Juz: derive directly from loaded ayah data — no separate fetch */
  const [currentJuz, setCurrentJuz] = useState(1);

  /* ── Surah data for ayah menu ─────────────────────────────────────── */
  const [arabicAyahs, setArabicAyahs]   = useState<ArabicAyah[]>([]);
  const [englishAyahs, setEnglishAyahs] = useState<EnglishAyah[]>([]);

  /* Fetch ayah data whenever currentSurah changes.
     currentSurah is always set correctly BEFORE this effect fires,
     so we never load data for the wrong surah.                          */
  useEffect(() => {
    if (surahDataCache[currentSurah]) {
      const cached = surahDataCache[currentSurah];
      setArabicAyahs(cached.arabic);
      setEnglishAyahs(cached.english);
      if (cached.arabic.length > 0) setCurrentJuz(cached.arabic[0].juz ?? 1);
      return;
    }
    fetchSurah(currentSurah).then(([arData, enData]: [any, any]) => {
      const arabic: ArabicAyah[]   = arData?.ayahs ?? [];
      const english: EnglishAyah[] = enData?.ayahs ?? [];
      surahDataCache[currentSurah] = { arabic, english };
      setArabicAyahs(arabic);
      setEnglishAyahs(english);
      if (arabic.length > 0) setCurrentJuz(arabic[0].juz ?? 1);
    }).catch(() => {});
  }, [currentSurah]);

  /* ── Per-ayah mini player ────────────────────────────────────────── */
  const [playingAyah, setPlayingAyah] = useState<PlayingAyah | null>(null);

  /* ── Memorization ────────────────────────────────────────────────── */
  const [showMemSetup,    setShowMemSetup]    = useState(false);
  const [memConfig,       setMemConfig]       = useState<MemorizationConfig | null>(null);
  const [memCurAyah,      setMemCurAyah]      = useState<{ surah: number; ayah: number } | null>(null);

  /* ── Word-level ayah selection ───────────────────────────────────── */
  const [selectedAyahKey, setSelectedAyahKey] = useState<string | null>(null);
  const [miniMenuPos, setMiniMenuPos]         = useState<{ x: number; y: number } | null>(null);

  /* Dismiss selection when page changes */
  useEffect(() => {
    setSelectedAyahKey(null);
    setMiniMenuPos(null);
  }, [currentPage]);

  /* Dismiss the mini menu */
  const dismissMiniMenu = useCallback(() => {
    setSelectedAyahKey(null);
    setMiniMenuPos(null);
  }, []);

  /* Handler called when user taps a word glyph */
  const handleWordTap = useCallback((surahNum: number, ayahNum: number, clientX: number, clientY: number) => {
    const key = `${surahNum}:${ayahNum}`;
    setSelectedAyahKey(prev => prev === key ? null : key);
    setMiniMenuPos({ x: clientX, y: clientY });
  }, []);

  /* ── Word-by-word audio highlight state (effect runs after audio state) */
  const [highlightedWord, setHighlightedWord] = useState<{
    surah: number; ayah: number; wordNum: number;
  } | null>(null);

  const handlePlayAyah = useCallback((ayahNum: number) => {
    setPlayingAyah({
      surahNum: currentSurah,
      surahName: SURAH_NAMES[currentSurah] || `سورة ${currentSurah}`,
      ayahNum,
      totalAyahs: arabicAyahs.length || 1,
      reciterId: EVERYAYAH_RECITERS[0].id,
    });
  }, [currentSurah, arabicAyahs.length]);

  /* ── Ayah action menu ────────────────────────────────────────────── */
  const [menuOpen, setMenuOpen] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number; t: number } | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY,
      t: Date.now(),
    };
  };

  const handleTouchEnd = useCallback((e: React.TouchEvent, pageNum: number) => {
    if (!touchStartRef.current || pageNum !== currentPage) return;
    const dx = Math.abs(e.changedTouches[0].clientX - touchStartRef.current.x);
    const dy = Math.abs(e.changedTouches[0].clientY - touchStartRef.current.y);
    const dt = Date.now() - touchStartRef.current.t;
    touchStartRef.current = null;
    /* Dismiss mini menu on background tap */
    if (dx < 10 && dy < 10 && dt < 500) {
      dismissMiniMenu();
    }
  }, [currentPage, dismissMiniMenu]);

  const handlePageClick = useCallback((pageNum: number) => {
    if (pageNum === currentPage) dismissMiniMenu();
  }, [currentPage, dismissMiniMenu]);

  /* Sidebar */
  const [showSidebar, setShowSidebar] = useState(false);
  const [showSidebarIndex, setShowSidebarIndex] = useState(false);

  /* Page jump panel */
  const [showPagePanel, setShowPagePanel] = useState(false);

  /* Ayah search panel */
  const [showAyahSearch, setShowAyahSearch] = useState(false);
  const [ayahSearchQuery, setAyahSearchQuery] = useState('');

  /* Mushaf-wide search panel */
  const [showMushafSearch, setShowMushafSearch] = useState(false);
  const [mushafQuery, setMushafQuery]           = useState('');
  const [mushafResults, setMushafResults]       = useState<any[]>([]);
  const [mushafLoading, setMushafLoading]       = useState(false);
  const [mushafError, setMushafError]           = useState(false);
  const mushafDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isArabicQuery = (s: string) => /[\u0600-\u06FF]/.test(s);

  useEffect(() => {
    const q = mushafQuery.trim();
    if (!showMushafSearch || !q || !isArabicQuery(q) || q.length < 3) {
      setMushafResults([]); setMushafLoading(false); return;
    }
    if (mushafDebounceRef.current) clearTimeout(mushafDebounceRef.current);
    setMushafLoading(true);
    mushafDebounceRef.current = setTimeout(async () => {
      setMushafError(false);
      try {
        const base  = import.meta.env.BASE_URL ?? '/';
        const data  = await loadFullQuran(base);
        const nq    = normalizeArS(q);
        const hits: any[] = [];
        for (const surah of data) {
          for (const ayah of surah.ayahs ?? []) {
            if (normalizeArS(ayah.text ?? '').includes(nq)) {
              hits.push({ surahNum: surah.number, surahName: SURAH_NAMES[surah.number] || surah.name, ayahNum: ayah.numberInSurah, page: ayah.page, text: ayah.text });
              if (hits.length >= 60) break;
            }
          }
          if (hits.length >= 60) break;
        }
        setMushafResults(hits);
      } catch { setMushafError(true); }
      finally  { setMushafLoading(false); }
    }, 400);
    return () => { if (mushafDebounceRef.current) clearTimeout(mushafDebounceRef.current); };
  }, [mushafQuery, showMushafSearch]);

  /* surahName needed early (before return) for sharePageAsScreenshot */
  const surahName = SURAH_NAMES[currentSurah] || `سورة ${currentSurah}`;

  /* ── Page-level Tafsir / Translation / Screenshot ───────────────────── */
  const [showPageTafsir, setShowPageTafsir]           = useState(false);
  const [showPageTranslation, setShowPageTranslation] = useState(false);
  const [sharingPage, setSharingPage]                 = useState(false);
  const [showPageShareChoice, setShowPageShareChoice] = useState(false);

  const sharePageAsText = useCallback(async () => {
    const pageAyahs = arabicAyahs.filter(a => a.page === currentPage);
    const body = `${surahName} · صفحة ${toArabicNumerals(currentPage)}\n\n${
      pageAyahs.map(a => a.text).join(' ')
    }`;
    if (navigator.share) {
      try { await navigator.share({ title: `القرآن الكريم — ${surahName}`, text: body }); } catch {}
    } else {
      await navigator.clipboard.writeText(body).catch(() => {});
      alert('تم نسخ النص إلى الحافظة');
    }
  }, [arabicAyahs, currentPage, surahName]);

  const sharingPageRef = useRef(false);

  const sharePageAsScreenshot = useCallback(async () => {
    /* Hard reentrancy guard — the "busy" UI state alone doesn't stop a
       second tap from a different entry point (mini menu vs. sidebar)
       while a capture/share is already in flight. */
    if (sharingPageRef.current) return;
    sharingPageRef.current = true;
    setSharingPage(true);
    try {
      const pageEl = document.querySelector<HTMLElement>(`[data-mushaf-page="${currentPage}"]`);
      if (!pageEl) throw new Error('Page element not found');

      /* The mushaf glyphs use custom @font-face fonts and a JS-measured
         scaleX() transform on the surah-name banner, so we wait for fonts
         and one extra paint before capturing to avoid the banner/basmallah
         being sampled mid-layout. html-to-image (toPng) captures the live
         DOM directly rather than cloning into a detached, font-less
         iframe, which avoids the overlap/squish bug seen with html2canvas. */
      if (document.fonts?.ready) await document.fonts.ready;
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));

      const dataUrl = await toPng(pageEl, {
        cacheBust: true,
        pixelRatio: Math.min(3, window.devicePixelRatio || 2),
        backgroundColor: '#FBF6EC',
        skipFonts: false,
      });

      const rendered = await new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload  = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to decode captured image'));
        img.src = dataUrl;
      });

      const W = rendered.width;
      const H = rendered.height;
      const footerH = 60;

      const canvas = document.createElement('canvas');
      canvas.width  = W + 40;
      canvas.height = H + 40 + footerH;
      const ctx = canvas.getContext('2d')!;

      /* Ivory background + decorative border */
      ctx.fillStyle = '#FBF6EC';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = '#3D77A6';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);

      /* Real page screenshot */
      ctx.drawImage(rendered, 20, 20, W, H);

      /* Footer label */
      ctx.fillStyle = '#1C3A56';
      ctx.font = 'bold 22px "Amiri", serif';
      ctx.textAlign = 'center';
      ctx.fillText(`صفحة ${currentPage} · ${surahName}`, canvas.width / 2, canvas.height - 20);

      const blob: Blob | null = await new Promise(res => canvas.toBlob(res, 'image/png'));
      if (!blob) throw new Error('Failed to encode image');

      const file = new File([blob], `quran_page_${currentPage}.png`, { type: 'image/png' });
      let shared = false;
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ title: `القرآن الكريم — ${surahName}`, files: [file] });
          shared = true;
        } catch (shareErr: any) {
          /* User cancelled the native share sheet — not an error. */
          if (shareErr?.name === 'AbortError') { shared = true; }
        }
      }
      if (!shared) {
        /* iOS Safari mostly ignores the `download` attribute on blob links,
           so opening the image in a new tab (where the user can long-press
           → "Add to Photos") is the only reliable cross-browser fallback. */
        const url = URL.createObjectURL(blob);
        const win = window.open(url, '_blank');
        if (!win) {
          const link = document.createElement('a');
          link.href = url;
          link.download = `quran_page_${currentPage}.png`;
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
        setTimeout(() => URL.revokeObjectURL(url), 30000);
      }
    } catch (e: any) {
      console.error('Share failed', e);
      alert('تعذّرت مشاركة الصفحة. يرجى المحاولة مرة أخرى.');
    } finally {
      sharingPageRef.current = false;
      setSharingPage(false);
    }
  }, [currentPage, surahName]);

  /* ── Audio ────────────────────────────────────────────────────────── */
  const audioRef        = useRef<HTMLAudioElement | null>(null);
  const [audioPlaying, setAudioPlaying]     = useState(false);
  const [audioTime, setAudioTime]           = useState(0);
  const [audioDuration, setAudioDuration]   = useState(0);
  const [audioLoading, setAudioLoading]     = useState(false);
  const [showAudioBar, setShowAudioBar]     = useState(false);

  const [showAudioMenu, setShowAudioMenu]     = useState(false);
  const [audioMode, setAudioMode]             = useState<'surah' | 'page'>('surah');
  const [pageAyahCurrent, setPageAyahCurrent] = useState<number | null>(null);
  const [pageAyahTotal, setPageAyahTotal]     = useState(0);
  const [menuReciterIdx, setMenuReciterIdx]   = useState(0); // index into EVERYAYAH_RECITERS
  const [ayahAnimKey, setAyahAnimKey]         = useState(0); // bumped on every ayah change to retrigger animation
  const [audioRepeat, setAudioRepeat]         = useState<'none' | 'one' | 'all'>('none');
  const [audioSpeed,  setAudioSpeed]          = useState(1);
  const [showReciterDropdown, setShowReciterDropdown] = useState(false);
  const [isPlayerMinimized, setIsPlayerMinimized]     = useState(false);

  /* refs so the `ended` handler (set once) can read latest values */
  const audioModeRef       = useRef<'surah' | 'page'>('surah');
  const pageQueueRef       = useRef<number[]>([]);
  const pageQueueIdxRef    = useRef(0);
  const pageQueueSurahRef  = useRef(1);
  const pageReciterRef     = useRef(EVERYAYAH_RECITERS[0].id);
  const audioRepeatRef     = useRef<'none' | 'one' | 'all'>('none');
  const audioSpeedRef      = useRef(1);

  useEffect(() => {
    const a = new window.Audio();
    audioRef.current = a;
    a.addEventListener('play',  () => { setAudioPlaying(true);  setAudioLoading(false); });
    a.addEventListener('pause', () => setAudioPlaying(false));
    a.addEventListener('ended', () => {
      if (audioModeRef.current === 'page' || audioModeRef.current === 'surah') {
        const repeat = audioRepeatRef.current;
        if (repeat === 'one') {
          /* replay same ayah */
          a.currentTime = 0;
          a.playbackRate = audioSpeedRef.current;
          a.play().catch(() => {});
          return;
        }
        const nextIdx = pageQueueIdxRef.current + 1;
        if (nextIdx < pageQueueRef.current.length) {
          pageQueueIdxRef.current = nextIdx;
          const ayahNum = pageQueueRef.current[nextIdx];
          setPageAyahCurrent(ayahNum);
          a.src = ayahUrl(pageReciterRef.current, pageQueueSurahRef.current, ayahNum);
          a.playbackRate = audioSpeedRef.current;
          a.play().catch(() => {});
        } else if (repeat === 'all') {
          /* restart queue from beginning */
          pageQueueIdxRef.current = 0;
          const ayahNum = pageQueueRef.current[0];
          setPageAyahCurrent(ayahNum);
          a.src = ayahUrl(pageReciterRef.current, pageQueueSurahRef.current, ayahNum);
          a.playbackRate = audioSpeedRef.current;
          a.play().catch(() => {});
        } else {
          setAudioPlaying(false); setAudioTime(0);
          setPageAyahCurrent(null); pageQueueIdxRef.current = 0;
        }
      }
    });
    a.addEventListener('timeupdate', () => setAudioTime(a.currentTime));
    a.addEventListener('loadedmetadata', () => setAudioDuration(a.duration));
    a.addEventListener('waiting', () => setAudioLoading(true));
    a.addEventListener('canplay', () => setAudioLoading(false));
    return () => { a.pause(); a.src = ''; };
  }, []);

  /* play/pause toggle used by the bar buttons */
  const handleAudioToggle = useCallback(() => {
    const a = audioRef.current!;
    audioPlaying ? a.pause() : a.play().catch(() => {});
  }, [audioPlaying]);

  /* ── Play the full surah ayah-by-ayah ───────────────────────────── */
  const handlePlaySurah = useCallback(() => {
    setShowAudioMenu(false);
    const allAyahNums = arabicAyahs
      .map(a => a.numberInSurah)
      .sort((a, b) => a - b);
    if (allAyahNums.length === 0) return;
    const reciterId = EVERYAYAH_RECITERS[menuReciterIdx].id;
    const surahNum  = currentSurah;
    pageQueueRef.current      = allAyahNums;
    pageQueueIdxRef.current   = 0;
    pageQueueSurahRef.current = surahNum;
    pageReciterRef.current    = reciterId;
    audioModeRef.current      = 'surah';
    setAudioMode('surah');
    setPageAyahCurrent(allAyahNums[0]);
    setPageAyahTotal(allAyahNums.length);
    const a = audioRef.current!;
    a.src = ayahUrl(reciterId, surahNum, allAyahNums[0]);
    setAudioLoading(true); setShowAudioBar(true);
    a.play().catch(() => setAudioLoading(false));
  }, [arabicAyahs, currentSurah, menuReciterIdx]);

  /* ── Play current page ayah by ayah ─────────────────────────────── */
  const handlePlayPage = useCallback(() => {
    setShowAudioMenu(false);
    const pageAyahNums = arabicAyahs
      .filter(a => a.page === currentPage)
      .map(a => a.numberInSurah)
      .sort((a, b) => a - b);
    if (pageAyahNums.length === 0) return;
    const reciterId = EVERYAYAH_RECITERS[menuReciterIdx].id;
    const surahNum  = currentSurah;
    pageQueueRef.current      = pageAyahNums;
    pageQueueIdxRef.current   = 0;
    pageQueueSurahRef.current = surahNum;
    pageReciterRef.current    = reciterId;
    audioModeRef.current      = 'page';
    setAudioMode('page');
    setPageAyahCurrent(pageAyahNums[0]);
    setPageAyahTotal(pageAyahNums.length);
    const a = audioRef.current!;
    a.src = ayahUrl(reciterId, surahNum, pageAyahNums[0]);
    setAudioLoading(true); setShowAudioBar(true);
    a.play().catch(() => setAudioLoading(false));
  }, [arabicAyahs, currentPage, currentSurah, menuReciterIdx]);

  const seekAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = Number(e.target.value);
    if (audioRef.current) audioRef.current.currentTime = t;
    setAudioTime(t);
  };
  const skipAudio = (d: number) => {
    if (audioRef.current)
      audioRef.current.currentTime = Math.max(0, Math.min(audioDuration, audioRef.current.currentTime + d));
  };
  const fmtTime = (s: number) =>
    !s || isNaN(s) ? '0:00' : `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

  /* skip to prev/next ayah in queue */
  const skipToAyah = useCallback((dir: -1 | 1) => {
    const newIdx = pageQueueIdxRef.current + dir;
    if (newIdx < 0 || newIdx >= pageQueueRef.current.length) return;
    pageQueueIdxRef.current = newIdx;
    const ayahNum = pageQueueRef.current[newIdx];
    setPageAyahCurrent(ayahNum);
    const a = audioRef.current!;
    a.src = ayahUrl(pageReciterRef.current, pageQueueSurahRef.current, ayahNum);
    a.playbackRate = audioSpeedRef.current;
    a.play().catch(() => {});
  }, []);

  /* change reciter while player is open */
  const changeReciterInPlayer = useCallback((idx: number) => {
    setMenuReciterIdx(idx);
    pageReciterRef.current = EVERYAYAH_RECITERS[idx].id;
    setShowReciterDropdown(false);
    const a = audioRef.current;
    if (!a || pageAyahCurrent === null) return;
    const wasPlaying = !a.paused;
    a.src = ayahUrl(EVERYAYAH_RECITERS[idx].id, pageQueueSurahRef.current, pageAyahCurrent);
    a.playbackRate = audioSpeedRef.current;
    if (wasPlaying) a.play().catch(() => {});
  }, [pageAyahCurrent]);

  /* cycle repeat mode */
  const cycleRepeat = useCallback(() => {
    setAudioRepeat(prev => {
      const next = prev === 'none' ? 'one' : prev === 'one' ? 'all' : 'none';
      audioRepeatRef.current = next;
      return next;
    });
  }, []);

  /* cycle speed */
  const cycleSpeed = useCallback(() => {
    setAudioSpeed(prev => {
      const idx = SPEEDS.indexOf(prev);
      const next = SPEEDS[(idx + 1) % SPEEDS.length];
      audioSpeedRef.current = next;
      if (audioRef.current) audioRef.current.playbackRate = next;
      return next;
    });
  }, []);

  /* close player */
  const closePlayer = useCallback(() => {
    audioRef.current?.pause();
    setShowAudioBar(false);
    setPageAyahCurrent(null);
    setShowReciterDropdown(false);
    setIsPlayerMinimized(false);
  }, []);

  /* Keyboard navigation — direction depends on scroll mode */
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (scrollModeRef.current === 'vertical') {
        if (e.key === 'ArrowDown') setCurrentPage(p => Math.min(p + 1, TOTAL_PAGES));
        if (e.key === 'ArrowUp')   setCurrentPage(p => Math.max(p - 1, 1));
      } else {
        if (e.key === 'ArrowRight') setCurrentPage(p => Math.min(p + 1, TOTAL_PAGES));
        if (e.key === 'ArrowLeft')  setCurrentPage(p => Math.max(p - 1, 1));
      }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, []);

  /* Bump animation key every time the playing ayah changes */
  useEffect(() => {
    if (pageAyahCurrent !== null) setAyahAnimKey(k => k + 1);
  }, [pageAyahCurrent]);

  /* ── Auto-scroll to the page of the currently playing ayah ──────── */
  useEffect(() => {
    if (!showAudioBar || pageAyahCurrent === null) return;
    const ayah = arabicAyahs.find(a => a.numberInSurah === pageAyahCurrent);
    if (!ayah || !ayah.page) return;
    if (ayah.page !== currentPage) {
      setCurrentPage(ayah.page);
    }
  }, [pageAyahCurrent]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Auto-scroll when AyahMiniPlayer advances to a new ayah ─────── */
  useEffect(() => {
    if (!playingAyah) return;
    const ayah = arabicAyahs.find(a => a.numberInSurah === playingAyah.ayahNum);
    if (!ayah?.page || ayah.page === currentPage) return;
    setCurrentPage(ayah.page);
  }, [playingAyah?.ayahNum]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Ayah-level audio highlight ─────────────────────────────────── */
  useEffect(() => {
    /* Memorization player takes top priority */
    if (memCurAyah) {
      setHighlightedWord({ surah: memCurAyah.surah, ayah: memCurAyah.ayah, wordNum: 0 });
      return;
    }
    /* AyahMiniPlayer next */
    if (playingAyah) {
      setHighlightedWord({ surah: playingAyah.surahNum, ayah: playingAyah.ayahNum, wordNum: 0 });
      return;
    }
    /* Page / surah audio bar */
    if (!showAudioBar || !audioPlaying || !pageAyahCurrent) {
      setHighlightedWord(null);
      return;
    }
    setHighlightedWord({ surah: currentSurah, ayah: pageAyahCurrent, wordNum: 0 });
  }, [memCurAyah, playingAyah?.surahNum, playingAyah?.ayahNum, playingAyah, showAudioBar, audioPlaying, pageAyahCurrent, currentSurah]);

  /* ── Auto-scroll to the memorization ayah's page ────────────────── */
  useEffect(() => {
    if (!memCurAyah) return;
    /* Same surah: use exact page from loaded ayah data */
    if (memCurAyah.surah === currentSurah) {
      const a = arabicAyahs.find(x => x.numberInSurah === memCurAyah.ayah);
      if (a?.page && a.page !== currentPage) {
        setCurrentPage(a.page);
        setTimeout(() => snapToPage(a.page), 30);
      }
    } else {
      /* Different surah: jump to its start page */
      const page = SURAH_START[memCurAyah.surah];
      if (page && page !== currentPage) {
        setCurrentPage(page);
        setTimeout(() => snapToPage(page), 30);
      }
    }
  }, [memCurAyah]); // eslint-disable-line react-hooks/exhaustive-deps

  const juzName   = JUZ_NAMES[currentJuz] ?? '';

  return (
    <div dir="rtl" className="h-[100dvh] flex flex-col overflow-hidden"
      style={{ background: M.outerBg, fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Header (مصغّر) ─────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center px-3 py-1 gap-2 z-20"
        style={{ background: M.headerBg, color: M.headerText }}>
        {/* زر فتح القائمة الجانبية */}
        <button
          onClick={() => setShowSidebar(true)}
          className="p-2 rounded-full hover:bg-white/10 transition-colors"
        >
          <AlignJustify size={18} />
        </button>
        <div className="flex-1 text-center">
          <p className="font-bold text-sm leading-tight" style={{ fontFamily: "'Amiri', serif" }}>
            {surahName}
          </p>
          <button
            onClick={() => setShowPagePanel(v => !v)}
            className="text-[10px] opacity-60 hover:opacity-90 transition-opacity"
          >
            {juzName} · <span className="font-bold opacity-90">ص{toArabicNumerals(currentPage)}</span>
          </button>
        </div>
        <Link href="/quran" className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <ChevronLeft size={20} />
        </Link>
      </div>

      {/* ── القائمة الجانبية ────────────────────────────────────────────── */}
      {showSidebar && (
        <div
          className="fixed inset-0 z-40 flex"
          dir="rtl"
          style={{ background: 'rgba(0,0,0,0.45)' }}
          onClick={() => setShowSidebar(false)}
        >
          <div
            className="w-72 h-full flex flex-col overflow-y-auto"
            style={{ background: M.headerBg, color: M.headerText }}
            onClick={e => e.stopPropagation()}
          >
            {/* رأس القائمة */}
            <div className="flex items-center justify-between px-4 pt-4 pb-3" style={{ borderBottom: `1px solid ${M.gold}28` }}>
              <button onClick={() => setShowSidebar(false)} className="p-1.5 rounded-full hover:bg-white/10">
                <X size={18} />
              </button>
              <p className="font-bold text-sm" style={{ fontFamily: "'Cairo', sans-serif" }}>الخيارات</p>
              <div style={{ width: 30 }} />
            </div>

            {/* وضع التصفح: أفقي / رأسي */}
            <div className="px-4 py-3" style={{ borderBottom: `1px solid ${M.gold}18` }}>
              <p className="text-[10px] opacity-40 mb-2.5" style={{ fontFamily: "'Cairo', sans-serif" }}>وضع التصفح</p>
              <div className="flex gap-2">
                <button
                  onClick={() => { if (scrollMode !== 'horizontal') { toggleScrollMode(); } setShowSidebar(false); }}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-2xl font-bold text-xs transition-all"
                  style={{ background: scrollMode === 'horizontal' ? M.gold : 'rgba(255,255,255,0.09)', color: '#fff' }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="2" y="3" width="20" height="18" rx="2"/>
                    <line x1="12" y1="3" x2="12" y2="21"/>
                  </svg>
                  المصحف الأفقي
                </button>
                <button
                  onClick={() => { if (scrollMode !== 'vertical') { toggleScrollMode(); } setShowSidebar(false); }}
                  className="flex-1 flex flex-col items-center gap-1.5 py-3 rounded-2xl font-bold text-xs transition-all"
                  style={{ background: scrollMode === 'vertical' ? M.gold : 'rgba(255,255,255,0.09)', color: '#fff' }}
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="2" width="18" height="20" rx="2"/>
                    <line x1="3" y1="12" x2="21" y2="12"/>
                  </svg>
                  المصحف الرأسي
                </button>
              </div>
            </div>

            {/* ألوان القراءة */}
            <div className="px-4 py-3" style={{ borderBottom: `1px solid ${M.gold}18` }}>
              <p className="text-[10px] opacity-40 mb-2.5" style={{ fontFamily: "'Cairo', sans-serif" }}>ألوان القراءة</p>
              <div className="grid grid-cols-6 gap-2">
                {READING_THEME_ORDER.map(id => {
                  const t = READING_THEMES[id];
                  const isSelected = readingTheme === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setReadingTheme(id)}
                      title={t.name}
                      className="flex flex-col items-center gap-1"
                    >
                      <span
                        className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
                        style={{
                          background: t.swatch,
                          border: isSelected ? `2px solid ${M.headerText}` : `2px solid transparent`,
                          boxShadow: isSelected ? `0 0 0 2px ${t.gold}` : 'none',
                        }}
                      >
                        {isSelected && <Check size={13} color={t.id === 'night' ? t.textColor : '#fff'} />}
                      </span>
                      <span className="text-[9px] truncate w-full text-center" style={{ opacity: 0.55 }}>{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* الفهرس */}
            <div style={{ borderBottom: `1px solid ${M.gold}12` }}>
              <button
                onClick={() => setShowSidebarIndex(v => !v)}
                className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
                style={{ color: showSidebarIndex ? M.goldLight : M.headerText }}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: showSidebarIndex ? M.gold : 'rgba(255,255,255,0.1)' }}>
                  <AlignJustify size={18} />
                </div>
                <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>الفهرس</span>
                <ChevronDown
                  size={14}
                  className="mr-auto transition-transform"
                  style={{ transform: showSidebarIndex ? 'rotate(180deg)' : 'none', opacity: 0.5 }}
                />
              </button>

              {showSidebarIndex && (
                <div className="pb-3 px-3" style={{ background: 'rgba(0,0,0,0.15)' }}>
                  <div className="grid grid-cols-3 gap-1.5 max-h-64 overflow-y-auto pt-2">
                    {Array.from({ length: 114 }, (_, i) => i + 1).map(s => (
                      <button
                        key={s}
                        onClick={() => { setCurrentPage(SURAH_START[s]); setShowSidebar(false); setShowSidebarIndex(false); }}
                        className="py-1.5 rounded-lg text-[11px] font-bold transition-all truncate px-1"
                        style={{
                          background: currentSurah === s ? M.gold : 'rgba(255,255,255,0.08)',
                          color: currentSurah === s ? '#fff' : M.headerText,
                        }}
                      >
                        {SURAH_NAMES[s]}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2 mt-2.5 items-center">
                    <input
                      type="number"
                      min={1}
                      max={604}
                      placeholder="رقم الصفحة (١–٦٠٤)"
                      className="flex-1 rounded-lg px-3 py-2 text-xs text-center outline-none"
                      style={{ background: 'rgba(255,255,255,0.12)', color: M.headerText, border: `1px solid ${M.gold}40`, fontFamily: "'Cairo', sans-serif" }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const v = parseInt((e.target as HTMLInputElement).value);
                          if (v >= 1 && v <= 604) { setCurrentPage(v); setShowSidebar(false); setShowSidebarIndex(false); }
                        }
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* البحث في الآيات */}
            <button
              onClick={() => { setShowAyahSearch(v => !v); setAyahSearchQuery(''); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ borderBottom: `1px solid ${M.gold}12`, color: showAyahSearch ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: showAyahSearch ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <Search size={18} />
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>البحث في الآيات</span>
            </button>

            {/* البحث في المصحف */}
            <button
              onClick={() => { setShowMushafSearch(true); setMushafQuery(''); setMushafResults([]); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ borderBottom: `1px solid ${M.gold}12`, color: showMushafSearch ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: showMushafSearch ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
                  <path d="M8 11h6M11 8v6" strokeLinecap="round"/>
                </svg>
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>البحث في المصحف</span>
            </button>

            {/* تفسير الصفحة */}
            <button
              onClick={() => { setShowPageTafsir(v => !v); setShowPageTranslation(false); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ borderBottom: `1px solid ${M.gold}12`, color: showPageTafsir ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: showPageTafsir ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <BookOpen size={18} />
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>تفسير الصفحة</span>
            </button>

            {/* ترجمة الصفحة */}
            <button
              onClick={() => { setShowPageTranslation(v => !v); setShowPageTafsir(false); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ borderBottom: `1px solid ${M.gold}12`, color: showPageTranslation ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: showPageTranslation ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <Globe size={18} />
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>ترجمة الصفحة</span>
            </button>

            {/* التحفيظ */}
            <button
              onClick={() => { setShowMemSetup(true); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ borderBottom: `1px solid ${M.gold}12`, color: (showMemSetup || memConfig) ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: (showMemSetup || memConfig) ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <GraduationCap size={18} />
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>التحفيظ</span>
            </button>

            {/* الصوتيات */}
            <div style={{ borderBottom: `1px solid ${M.gold}12` }}>
              <button
                onClick={() => setShowAudioMenu(v => !v)}
                className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
                style={{ color: (showAudioBar || showAudioMenu) ? M.goldLight : M.headerText }}
              >
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: (showAudioBar || showAudioMenu) ? M.gold : 'rgba(255,255,255,0.1)' }}>
                  {audioLoading
                    ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    : <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg>}
                </div>
                <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>الصوتيات</span>
                <ChevronDown
                  size={14}
                  className="mr-auto transition-transform"
                  style={{ transform: showAudioMenu ? 'rotate(180deg)' : 'none', opacity: 0.5 }}
                />
              </button>

              {/* قائمة الصوتيات داخل الجانبي */}
              {showAudioMenu && (
                <div className="px-4 pb-3" style={{ background: 'rgba(0,0,0,0.15)' }}>
                  {/* اختيار الشيخ */}
                  <p className="text-[10px] opacity-40 mb-2 pt-2" style={{ fontFamily: "'Cairo', sans-serif" }}>اختر الشيخ</p>
                  <div className="space-y-1 max-h-44 overflow-y-auto mb-3">
                    {EVERYAYAH_RECITERS.map((r, idx) => (
                      <button
                        key={r.id}
                        onClick={() => setMenuReciterIdx(idx)}
                        className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl transition-all"
                        style={{ background: menuReciterIdx === idx ? `${M.gold}30` : 'transparent' }}
                      >
                        <div
                          className="w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0"
                          style={{
                            borderColor: menuReciterIdx === idx ? M.gold : 'rgba(255,255,255,0.3)',
                            background: menuReciterIdx === idx ? M.gold : 'transparent',
                          }}
                        >
                          {menuReciterIdx === idx && <div className="w-1 h-1 rounded-full bg-white" />}
                        </div>
                        <span style={{ fontSize: 12, fontFamily: "'Cairo', sans-serif", fontWeight: menuReciterIdx === idx ? 700 : 400, color: menuReciterIdx === idx ? M.goldLight : M.headerText }}>
                          {r.name}
                        </span>
                      </button>
                    ))}
                  </div>
                  {/* طريقة التشغيل */}
                  <p className="text-[10px] opacity-40 mb-2" style={{ fontFamily: "'Cairo', sans-serif" }}>طريقة التشغيل</p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => { handlePlayPage(); setShowSidebar(false); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all"
                      style={{ background: audioMode === 'page' && showAudioBar ? M.gold : 'rgba(255,255,255,0.1)', color: '#fff' }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/>
                      </svg>
                      الصفحة
                    </button>
                    <button
                      onClick={() => { handlePlaySurah(); setShowSidebar(false); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold transition-all"
                      style={{ background: audioMode === 'surah' && showAudioBar ? M.gold : 'rgba(255,255,255,0.1)', color: '#fff' }}
                    >
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>
                      </svg>
                      السورة
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* مشاركة الصفحة */}
            <button
              onClick={() => { setShowPageShareChoice(true); setShowSidebar(false); }}
              className="flex items-center gap-3 px-4 py-3.5 w-full transition-all active:opacity-70"
              style={{ color: sharingPage ? M.goldLight : M.headerText }}
            >
              <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: sharingPage ? M.gold : 'rgba(255,255,255,0.1)' }}>
                <ImageDown size={18} />
              </div>
              <span style={{ fontSize: 14, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>
                {sharingPage ? 'جاري المشاركة…' : 'مشاركة الصفحة'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* ── مشاركة الصفحة: اختيار نص/صورة ─────────────────────────────── */}
      {showPageShareChoice && (
        <ShareChoiceSheet
          busy={sharingPage}
          onShareText={async () => { await sharePageAsText(); setShowPageShareChoice(false); }}
          onShareImage={async () => { await sharePageAsScreenshot(); setShowPageShareChoice(false); }}
          onClose={() => setShowPageShareChoice(false)}
        />
      )}



      {/* ── Page jump panel ────────────────────────────────────────────── */}
      {showPagePanel && (
        <div className="fixed inset-0 z-30 flex" onClick={() => setShowPagePanel(false)}>
          <div className="mr-auto w-72 h-full shadow-2xl overflow-y-auto p-4"
            style={{ background: M.headerBg, color: M.headerText }}
            onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm">الانتقال إلى سورة</h3>
              <button onClick={() => setShowPagePanel(false)} className="opacity-60 hover:opacity-100"><X size={18} /></button>
            </div>
            <div className="grid grid-cols-3 gap-1.5 max-h-80 overflow-y-auto mb-4">
              {Array.from({ length: 114 }, (_, i) => i + 1).map(s => (
                <button key={s} onClick={() => { setCurrentPage(SURAH_START[s]); setShowPagePanel(false); }}
                  className="py-1.5 rounded-lg text-xs font-bold transition-all truncate px-1"
                  style={{
                    background: currentSurah === s ? M.gold : 'rgba(255,255,255,0.08)',
                    color: currentSurah === s ? '#fff' : M.headerText,
                  }}>
                  {SURAH_NAMES[s]}
                </button>
              ))}
            </div>
            <div className="flex gap-2 items-center">
              <input type="number" min={1} max={604} placeholder="رقم الصفحة (1-604)"
                className="flex-1 rounded-lg px-3 py-2 text-sm text-center outline-none"
                style={{ background: 'rgba(255,255,255,0.12)', color: M.headerText, border: `1px solid ${M.gold}50` }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const v = parseInt((e.target as HTMLInputElement).value);
                    if (v >= 1 && v <= 604) { setCurrentPage(v); setShowPagePanel(false); }
                  }
                }} />
            </div>
          </div>
        </div>
      )}

      {/* ── Ayah search panel ──────────────────────────────────────────── */}
      {showAyahSearch && (
        <div className="fixed inset-0 z-30 flex flex-col" onClick={() => setShowAyahSearch(false)}>
          <div
            className="w-full shadow-2xl flex flex-col"
            style={{ background: M.headerBg, color: M.headerText, maxHeight: '70dvh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Search input */}
            <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: `1px solid ${M.gold}25` }}>
              <Search size={15} className="opacity-50 shrink-0" />
              <input
                autoFocus
                dir="rtl"
                type="text"
                placeholder={`بحث في آيات ${surahName}…`}
                value={ayahSearchQuery}
                onChange={e => setAyahSearchQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm placeholder:opacity-40"
                style={{ color: M.headerText, fontFamily: "'Amiri', serif" }}
              />
              <button onClick={() => setShowAyahSearch(false)} className="opacity-50 hover:opacity-100 shrink-0">
                <X size={16} />
              </button>
            </div>
            {/* Results */}
            <div className="overflow-y-auto">
              {ayahSearchQuery.trim().length < 4 ? (
                <p className="text-center py-8 text-xs opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  {ayahSearchQuery.trim().length === 0 ? 'اكتب كلمة للبحث في آيات السورة' : `أدخل ${toArabicNumerals(4 - ayahSearchQuery.trim().length)} أحرف أخرى…`}
                </p>
              ) : (() => {
                /* Strip diacritics + normalize alef/teh marbuta variants */
                const DIAC_RE  = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
                const DIAC_ONE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
                const normalize = (s: string) =>
                  s.replace(DIAC_RE, '')
                   .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627') /* أإآٱ → ا */
                   .replace(/\u0629/g, '\u0647')                      /* ة → ه */
                   .replace(/\u0649/g, '\u064A');                     /* ى → ي */
                /* Build map: normalized_index → original_index */
                const buildMap = (orig: string): { norm: string; map: number[] } => {
                  const map: number[] = [];
                  let norm = '';
                  for (let i = 0; i < orig.length; i++) {
                    if (!DIAC_ONE.test(orig[i])) {
                      const c = orig[i]
                        .replace(/[\u0622\u0623\u0625\u0671]/, '\u0627')
                        .replace(/\u0629/, '\u0647')
                        .replace(/\u0649/, '\u064A');
                      norm += c;
                      map.push(i);
                    }
                  }
                  return { norm, map };
                };
                const q = normalize(ayahSearchQuery.trim());
                const results = arabicAyahs.filter((a: any) => normalize(a.text ?? '').includes(q));
                if (results.length === 0) {
                  return (
                    <p className="text-center py-8 text-xs opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                      لا توجد نتائج لـ «{ayahSearchQuery.trim()}»
                    </p>
                  );
                }
                return results.map((a: any) => {
                  const txt: string = a.text ?? '';
                  const { norm, map } = buildMap(txt);
                  const sIdx = norm.indexOf(q);
                  const origStart = sIdx >= 0 ? map[sIdx] : -1;
                  const origEnd   = sIdx >= 0 && sIdx + q.length - 1 < map.length ? map[sIdx + q.length - 1] + 1 : -1;
                  const before = origStart >= 0 ? txt.slice(0, origStart) : txt;
                  const match  = origStart >= 0 ? txt.slice(origStart, origEnd) : '';
                  const after  = origStart >= 0 ? txt.slice(origEnd) : '';
                  return (
                    <button
                      key={a.numberInSurah}
                      dir="rtl"
                      onClick={() => {
                        if (a.page) setCurrentPage(a.page);
                        setShowAyahSearch(false);
                        setAyahSearchQuery('');
                      }}
                      className="w-full text-right px-4 py-3 transition-all active:opacity-60"
                      style={{ borderBottom: `1px solid ${M.gold}12` }}
                    >
                      <div className="flex items-start gap-2">
                        <span
                          className="shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5"
                          style={{ background: `${M.gold}25`, color: M.goldLight }}
                        >
                          {toArabicNumerals(a.numberInSurah)}
                        </span>
                        <p className="flex-1 text-sm leading-7" style={{ fontFamily: "'Amiri', serif" }}>
                          {before}
                          <mark style={{ background: `${M.gold}50`, color: M.headerText, borderRadius: 3, padding: '0 2px' }}>
                            {match}
                          </mark>
                          {after}
                        </p>
                        {a.page && (
                          <span className="text-[10px] opacity-40 shrink-0 mt-1">ص{toArabicNumerals(a.page)}</span>
                        )}
                      </div>
                    </button>
                  );
                });
              })()}
            </div>
          </div>
        </div>
      )}

      {/* ── Mushaf-wide search panel ────────────────────────────────────── */}
      {showMushafSearch && (
        <div className="fixed inset-0 z-50 flex flex-col" dir="rtl"
          style={{ background: 'rgba(10,22,34,0.6)', backdropFilter: 'blur(3px)' }}
          onClick={() => setShowMushafSearch(false)}>
          <div
            className="w-full flex flex-col rounded-b-3xl shadow-2xl"
            style={{ background: M.headerBg, color: M.headerText, maxHeight: '80dvh' }}
            onClick={e => e.stopPropagation()}
          >
            {/* Input */}
            <div className="flex items-center gap-2 px-4 py-3.5" style={{ borderBottom: `1px solid ${M.gold}25` }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="opacity-50 shrink-0">
                <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
              </svg>
              <input
                autoFocus
                dir="rtl"
                type="text"
                placeholder="ابحث في القرآن الكريم…"
                value={mushafQuery}
                onChange={e => setMushafQuery(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm placeholder:opacity-40"
                style={{ color: M.headerText, fontFamily: "'Amiri', serif" }}
              />
              {mushafQuery && (
                <button onClick={() => { setMushafQuery(''); setMushafResults([]); }} className="opacity-50 hover:opacity-100 shrink-0">
                  <X size={15} />
                </button>
              )}
              <button onClick={() => setShowMushafSearch(false)} className="opacity-50 hover:opacity-100 shrink-0 mr-1">
                <X size={16} />
              </button>
            </div>

            {/* Results */}
            <div className="overflow-y-auto flex-1">
              {/* placeholder hints */}
              {!mushafQuery.trim() && (
                <p className="text-center py-10 text-xs opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  اكتب كلمة بالعربية للبحث في كل القرآن
                </p>
              )}
              {mushafQuery.trim() && !isArabicQuery(mushafQuery) && (
                <p className="text-center py-10 text-xs opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  أدخل النص بالعربية للبحث
                </p>
              )}
              {isArabicQuery(mushafQuery) && mushafQuery.trim().length < 3 && (
                <p className="text-center py-10 text-xs opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  أدخل {toArabicNumerals(3 - mushafQuery.trim().length)} أحرف أخرى…
                </p>
              )}

              {/* Loading */}
              {mushafLoading && (
                <div className="flex justify-center py-12">
                  <div className="w-7 h-7 rounded-full border-4 animate-spin"
                    style={{ borderColor: `${M.gold}33`, borderTopColor: M.gold }} />
                </div>
              )}

              {/* Error */}
              {mushafError && (
                <p className="text-center py-10 text-xs opacity-50" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  ⚠️ تعذّر التحميل. تحقق من الاتصال وأعد المحاولة.
                </p>
              )}

              {/* No results */}
              {!mushafLoading && !mushafError && mushafResults.length === 0 && isArabicQuery(mushafQuery) && mushafQuery.trim().length >= 3 && (
                <p className="text-center py-10 text-xs opacity-50" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  لا توجد نتائج لـ «{mushafQuery.trim()}»
                </p>
              )}

              {/* Results count */}
              {mushafResults.length > 0 && (
                <p className="px-4 pt-2.5 pb-1 text-[10px] opacity-40" style={{ fontFamily: "'Cairo', sans-serif" }}>
                  {toArabicNumerals(mushafResults.length)} نتيجة{mushafResults.length >= 60 ? ' (أول ٦٠)' : ''}
                </p>
              )}

              {/* Results list */}
              {mushafResults.map((hit, idx) => {
                const txt: string = hit.text ?? '';
                const nq = normalizeArS(mushafQuery.trim());
                const { norm, map } = buildNormMapS(txt);
                const normIdx = norm.indexOf(nq);
                const origStart = normIdx !== -1 ? map[normIdx] : -1;
                const origEnd   = normIdx !== -1 && (normIdx + nq.length - 1) < map.length
                  ? map[normIdx + nq.length - 1] + 1
                  : txt.length;
                return (
                  <button
                    key={idx}
                    dir="rtl"
                    onClick={() => {
                      if (hit.page) setCurrentPage(hit.page);
                      setShowMushafSearch(false);
                      setMushafQuery('');
                      setMushafResults([]);
                    }}
                    className="w-full text-right px-4 py-3 transition-all active:opacity-60"
                    style={{ borderBottom: `1px solid ${M.gold}10` }}
                  >
                    <div className="flex items-start gap-2.5">
                      <div className="flex flex-col items-center shrink-0 mt-0.5">
                        <span className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold"
                          style={{ background: `${M.gold}25`, color: M.goldLight }}>
                          {toArabicNumerals(hit.ayahNum)}
                        </span>
                        <span className="text-[9px] opacity-35 mt-0.5" style={{ fontFamily: "'Cairo', sans-serif" }}>
                          ص{toArabicNumerals(hit.page)}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold mb-0.5" style={{ color: M.gold, fontFamily: "'Cairo', sans-serif" }}>
                          {hit.surahName} • آية {toArabicNumerals(hit.ayahNum)}
                        </p>
                        <p className="text-sm leading-7 text-right line-clamp-2" style={{ fontFamily: "'Amiri', serif", color: M.headerText }}>
                          {origStart === -1 ? txt : (
                            <>
                              {txt.slice(0, origStart)}
                              <mark style={{ background: `${M.gold}40`, color: M.goldLight, borderRadius: 3, padding: '0 2px', fontWeight: 700 }}>
                                {txt.slice(origStart, origEnd)}
                              </mark>
                              {txt.slice(origEnd)}
                            </>
                          )}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════════════════════════
           SCROLL-SNAP HORIZONTAL VIEWER / PDF VERTICAL VIEWER
         ════════════════════════════════════════════════════════════════ */}
      <div
        ref={scrollRef}
        onScroll={scrollMode === 'vertical' ? handleVerticalScroll : undefined}
        className={`flex-1 flex ${scrollMode === 'horizontal' ? 'flex-row overflow-x-auto overflow-y-hidden' : 'flex-col overflow-y-auto overflow-x-hidden'}`}
        style={{
          scrollSnapType: scrollMode === 'horizontal' ? 'x mandatory' : 'none',
          WebkitOverflowScrolling: 'touch',
          msOverflowStyle: 'none',
          scrollbarWidth: 'none',
          ...(scrollMode === 'vertical' ? {
            padding: '0',
          } : {}),
        }}
      >
        {Array.from({ length: TOTAL_PAGES }, (_, i) => {
          const pageNum = i + 1;
          const isCurrentPage = pageNum === currentPage;

          if (scrollMode === 'vertical') {
            return (
              <div
                key={pageNum}
                ref={el => { pageRefs.current[i] = el; }}
                style={{
                  flexShrink: 0,
                  width: '100%',
                  aspectRatio: '17 / 24',
                  minHeight: scrollContainerH > 0 ? scrollContainerH : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  overflow: 'hidden',
                }}
                onTouchStart={handleTouchStart}
                onTouchEnd={(e) => handleTouchEnd(e, pageNum)}
                onClick={() => handlePageClick(pageNum)}
              >
                <MushafFontPage
                  pageNum={pageNum}
                  isActive={Math.abs(pageNum - currentPage) <= WINDOW}
                  selectedAyahKey={isCurrentPage ? selectedAyahKey : null}
                  highlightedWord={isCurrentPage ? highlightedWord : null}
                  onWordTap={isCurrentPage ? handleWordTap : undefined}
                  theme={M}
                />
              </div>
            );
          }

          return (
            <div
              key={pageNum}
              ref={el => { pageRefs.current[i] = el; }}
              className="flex-shrink-0 w-full h-full flex flex-col items-center justify-center overflow-hidden"
              style={{
                scrollSnapAlign: 'center',
                scrollSnapStop: 'always',
              }}
              onTouchStart={handleTouchStart}
              onTouchEnd={(e) => handleTouchEnd(e, pageNum)}
              onClick={() => handlePageClick(pageNum)}
            >
              <div className="w-full h-full flex flex-col">
                <MushafFontPage
                  pageNum={pageNum}
                  isActive={Math.abs(pageNum - currentPage) <= WINDOW}
                  selectedAyahKey={isCurrentPage ? selectedAyahKey : null}
                  highlightedWord={isCurrentPage ? highlightedWord : null}
                  onWordTap={isCurrentPage ? handleWordTap : undefined}
                  theme={M}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Playing Ayah Highlight Bar ────────────────────────────────── */}
      <style>{`
        @keyframes ayahSlideIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .ayah-slide-in { animation: ayahSlideIn 0.3s ease; }
        @keyframes mushafFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
      `}</style>
      <style>{`
        @keyframes ayahWave {
          from { transform: scaleY(0.4); }
          to   { transform: scaleY(1); }
        }
      `}</style>

      {/* ── Dot indicator ──────────────────────────────────────────────── */}
      <div className="flex-shrink-0 flex items-center justify-center gap-1 py-1.5"
        style={{ background: M.outerBg }}>
        {[-2, -1, 0, 1, 2].map(offset => {
          const p = currentPage + offset;
          if (p < 1 || p > TOTAL_PAGES) return <span key={offset} style={{ width: 6, height: 6 }} />;
          return (
            <button key={offset}
              onClick={() => setCurrentPage(p)}
              className="rounded-full transition-all"
              style={{
                width:  offset === 0 ? 20 : 6,
                height: 6,
                background: offset === 0 ? M.gold : `${M.gold}40`,
              }} />
          );
        })}
      </div>

      {/* ── Tap hint (first visit) ─────────────────────────────────────── */}
      <TapHint />

      {/* ══════════════════════════════════════════════════════════════════
           AYAH ACTION MENU
         ══════════════════════════════════════════════════════════════════ */}
      {menuOpen && (
        <AyahActionMenu
          surahNum={currentSurah}
          surahName={surahName}
          currentPage={currentPage}
          arabicAyahs={arabicAyahs}
          englishAyahs={englishAyahs}
          onClose={() => { setMenuOpen(false); }}
          onPlayAyah={handlePlayAyah}
        />
      )}

      {/* ── Per-ayah action menu (tap a word) ───────────────────────── */}
      {selectedAyahKey && miniMenuPos && (() => {
        const ayahNum     = parseInt(selectedAyahKey.split(':')[1], 10);
        const isBookmarked = bookmarks.some(
          b => b.surahNumber === currentSurah && b.ayahNumber === ayahNum
        );
        const screenH   = window.innerHeight;
        const menuH     = 260;
        const rawY      = miniMenuPos.y + 16;
        const posY      = rawY + menuH > screenH - 60 ? miniMenuPos.y - menuH - 10 : rawY;

        const rows: { icon: React.ReactNode; label: string; action: () => void }[] = [
          {
            icon: <BookOpen size={18} />,
            label: 'التفسير',
            action: () => { dismissMiniMenu(); setShowPageTafsir(true); },
          },
          {
            icon: <Globe size={18} />,
            label: 'الترجمة',
            action: () => { dismissMiniMenu(); setShowPageTranslation(true); },
          },
          {
            icon: <Play size={18} />,
            label: 'الاستماع للآية',
            action: () => { dismissMiniMenu(); handlePlayAyah(ayahNum); },
          },
          {
            icon: <Bookmark size={18} fill={isBookmarked ? 'currentColor' : 'none'} />,
            label: isBookmarked ? 'إزالة المرجعية' : 'علامة مرجعية',
            action: () => { toggleBookmark(currentSurah, ayahNum); dismissMiniMenu(); },
          },
          {
            icon: <Share2 size={18} />,
            label: 'مشاركة',
            action: () => { shareMiniAsText(); },
          },
        ];

        const shareMiniAsText = async () => {
          const ayah = arabicAyahs.find(a => a.numberInSurah === ayahNum);
          const text = `${ayah?.text ?? ''}\n\n— سورة ${surahName}، الآية ${toArabicNumerals(ayahNum)}`;
          if (navigator.share) {
            try { await navigator.share({ text }); } catch {}
          } else {
            try { await navigator.clipboard.writeText(text); } catch {}
          }
          dismissMiniMenu();
        };

        return (
          <>
            {/* backdrop */}
            <div className="fixed inset-0 z-40" onClick={dismissMiniMenu} />
            {/* menu card */}
            <div
              key={selectedAyahKey}
              className="fixed z-50 overflow-hidden"
              style={{
                left: '50%',
                top: Math.min(Math.max(posY, 60), screenH - menuH - 20),
                transform: 'translateX(-50%)',
                width: 230,
                borderRadius: 18,
                background: '#F5EDE0',
                boxShadow: '0 8px 32px rgba(28,58,86,0.28)',
                direction: 'rtl',
              }}
              onClick={e => e.stopPropagation()}
            >
              {rows.map((row, idx) => (
                <button
                  key={idx}
                  onClick={row.action}
                  className="w-full flex items-center gap-3 transition-colors active:bg-black/8"
                  style={{
                    padding: '13px 18px',
                    borderTop: idx > 0 ? '1px solid rgba(61,119,166,0.18)' : 'none',
                    color: '#1C3A56',
                    fontFamily: "'Cairo', sans-serif",
                    fontSize: 15,
                    fontWeight: 600,
                    background: 'transparent',
                  }}
                >
                  <span style={{ color: '#3D77A6', display: 'flex', alignItems: 'center' }}>
                    {row.icon}
                  </span>
                  <span>{row.label}</span>
                </button>
              ))}
            </div>

          </>
        );
      })()}

      {/* ── Full Audio Player Sheet (fixed bottom) — same design as AyahMiniPlayer ── */}
      {showAudioBar && (() => {
        const reciterName = EVERYAYAH_RECITERS[menuReciterIdx].name;
        const pct = audioDuration ? (audioTime / audioDuration) * 100 : 0;
        const repeatBadge = audioRepeat === 'one' ? '∞' : audioRepeat === 'all' ? '↺' : null;
        const speedLabel = audioSpeed === 0.75 ? '0.75×' : audioSpeed === 1 ? '1×' : audioSpeed === 1.25 ? '1.25×' : audioSpeed === 1.5 ? '1.5×' : '2×';

        /* ── Minimised pill ── */
        if (isPlayerMinimized) return (
          <div
            className="fixed z-50 flex items-center gap-2 px-3 py-2.5 rounded-2xl shadow-xl"
            style={{ bottom: 16, right: 16, background: '#1C3A56', direction: 'rtl', maxWidth: 240, fontFamily: "'Cairo', sans-serif" }}
          >
            <button onClick={handleAudioToggle}
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{ background: M.gold }}>
              {audioLoading
                ? <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin"/>
                : audioPlaying
                  ? <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                  : <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
            </button>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold truncate" style={{ color: M.goldLight, fontFamily: "'Cairo', sans-serif" }}>
                {surahName}{pageAyahCurrent !== null ? ` · آية ${toArabicNumerals(pageAyahCurrent)}` : ''}
              </p>
              <p className="text-[10px] truncate" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: "'Cairo', sans-serif" }}>{reciterName}</p>
            </div>
            <button onClick={() => setIsPlayerMinimized(false)}
              className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
              style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="18 15 12 9 6 15"/></svg>
            </button>
          </div>
        );

        /* ── Full player ── */
        return (
          <div
            className="fixed inset-x-0 z-50"
            style={{ bottom: 0, background: '#F7FAFC', boxShadow: '0 -2px 24px rgba(0,0,0,0.15)', direction: 'rtl', fontFamily: "'Cairo', sans-serif" }}
          >
            {/* Reciter picker */}
            {showReciterDropdown && (
              <div className="max-h-52 overflow-y-auto px-2 py-1" style={{ borderBottom: '1px solid rgba(61,119,166,0.15)' }}>
                {EVERYAYAH_RECITERS.map((r, idx) => (
                  <button key={r.id} onClick={() => changeReciterInPlayer(idx)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all active:opacity-70"
                    style={{ background: menuReciterIdx === idx ? '#3D77A612' : 'transparent' }}>
                    <span style={{ fontSize: 13, fontFamily: "'Cairo', sans-serif", color: menuReciterIdx === idx ? '#3D77A6' : '#16283A', fontWeight: menuReciterIdx === idx ? 700 : 400 }}>
                      {r.name}
                    </span>
                    {menuReciterIdx === idx && <Check size={14} style={{ color: '#3D77A6' }} />}
                  </button>
                ))}
              </div>
            )}

            {/* Top info row */}
            <div className="flex items-center gap-1 px-3 pt-2.5 pb-1">
              {/* Close */}
              <button onClick={closePlayer}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
                style={{ background: 'rgba(30,50,68,0.08)', color: '#1C3A56' }}>
                <X size={14} />
              </button>
              {/* Repeat badge (clock icon) */}
              <button onClick={cycleRepeat}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative active:opacity-70"
                style={{ background: audioRepeat !== 'none' ? '#3D77A618' : 'rgba(30,50,68,0.08)', color: audioRepeat !== 'none' ? '#3D77A6' : '#6B8299' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                {repeatBadge && (
                  <span style={{ position:'absolute', top:0, right:0, minWidth:14, height:14, borderRadius:7, background:'#3D77A6', color:'#fff', fontSize:8, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 2px' }}>
                    {repeatBadge}
                  </span>
                )}
              </button>
              {/* Minimise */}
              <button onClick={() => setIsPlayerMinimized(true)}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
                style={{ background: 'rgba(30,50,68,0.08)', color: '#6B8299' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
              </button>
              {/* Reciter name — centre, tappable */}
              <button onClick={() => setShowReciterDropdown(v => !v)} className="flex-1 min-w-0 text-center active:opacity-70">
                <span style={{ fontSize: 13, fontFamily: "'Cairo', sans-serif", fontWeight: 700, color: '#16283A' }}>{reciterName}</span>
              </button>
              {/* Surah · ayah */}
              <span style={{ fontSize: 11, color: '#6B8299', fontFamily: "'Cairo', sans-serif", flexShrink: 0 }}>
                {surahName}{pageAyahCurrent !== null ? ` · ${toArabicNumerals(pageAyahCurrent)}` : ''}
              </span>
              {/* Gear — opens reciter picker */}
              <button onClick={() => setShowReciterDropdown(v => !v)}
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
                style={{ background: showReciterDropdown ? '#3D77A618' : 'rgba(30,50,68,0.08)', color: showReciterDropdown ? '#3D77A6' : '#6B8299' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
              </button>
            </div>

            {/* Seek bar */}
            <div className="flex items-center gap-2 px-4 py-1">
              <span style={{ fontSize: 10, color: '#6B8299', width: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtTime(audioTime)}</span>
              <div className="flex-1 relative h-5 flex items-center">
                <div className="absolute inset-x-0 h-1 rounded-full overflow-hidden" style={{ background: '#D7E3EC' }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#3D77A6' }} />
                </div>
                <input type="range" min={0} max={audioDuration || 0} value={audioTime} onChange={seekAudio}
                  className="absolute inset-x-0 h-full opacity-0 cursor-pointer" style={{ WebkitAppearance: 'none' as const }} />
              </div>
              <span style={{ fontSize: 10, color: '#6B8299', width: 28, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(audioDuration)}</span>
            </div>

            {/* Controls row */}
            <div className="flex items-center justify-around px-4 pb-4 pt-1">
              {/* Speed */}
              <button onClick={cycleSpeed}
                className="w-11 h-11 rounded-xl flex items-center justify-center active:opacity-70"
                style={{ background: 'rgba(30,50,68,0.07)' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#1C3A56', letterSpacing: '-0.5px' }}>{speedLabel}</span>
              </button>
              {/* Prev ayah */}
              <button onClick={() => skipToAyah(-1)}
                disabled={pageQueueIdxRef.current <= 0}
                className="w-11 h-11 flex items-center justify-center active:opacity-70"
                style={{ color: pageQueueIdxRef.current <= 0 ? 'rgba(30,50,68,0.2)' : '#1C3A56' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="19 20 9 12 19 4 19 20"/>
                  <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
              {/* Play / Pause */}
              <button onClick={handleAudioToggle}
                className="w-[58px] h-[58px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform"
                style={{ background: '#3D77A6', boxShadow: '0 4px 20px rgba(61,119,166,0.45)' }}>
                {audioLoading
                  ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"/>
                  : audioPlaying
                    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                    : <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
              </button>
              {/* Next ayah */}
              <button onClick={() => skipToAyah(1)}
                disabled={pageQueueIdxRef.current >= pageQueueRef.current.length - 1}
                className="w-11 h-11 flex items-center justify-center active:opacity-70"
                style={{ color: pageQueueIdxRef.current >= pageQueueRef.current.length - 1 ? 'rgba(30,50,68,0.2)' : '#1C3A56' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                  <polygon points="5 4 15 12 5 20 5 4"/>
                  <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2"/>
                </svg>
              </button>
              {/* Repeat with badge */}
              <button onClick={cycleRepeat}
                className="w-11 h-11 rounded-xl flex items-center justify-center relative active:opacity-70"
                style={{ background: audioRepeat !== 'none' ? '#3D77A615' : 'rgba(30,50,68,0.07)', color: audioRepeat !== 'none' ? '#3D77A6' : '#6B8299' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="17 1 21 5 17 9"/>
                  <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
                  <polyline points="7 23 3 19 7 15"/>
                  <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
                </svg>
                {repeatBadge && (
                  <span style={{ position:'absolute', top:4, right:4, minWidth:14, height:14, borderRadius:7, background:'#3D77A6', color:'#fff', fontSize:8, fontWeight:800, display:'flex', alignItems:'center', justifyContent:'center', padding:'0 2px' }}>
                    {repeatBadge}
                  </span>
                )}
              </button>
            </div>
            <div style={{ height: 'env(safe-area-inset-bottom, 0px)' }} />
          </div>
        );
      })()}

      {/* ── Per-ayah mini player ─────────────────────────────────────── */}
      {playingAyah && (
        <AyahMiniPlayer
          playing={playingAyah}
          onClose={() => setPlayingAyah(null)}
          onChangeAyah={(n) => setPlayingAyah(prev => prev ? { ...prev, ayahNum: n } : null)}
        />
      )}

      {/* ── Memorization setup sheet ──────────────────────────────────── */}
      {showMemSetup && (
        <MemorizationSetup
          initialSurah={currentSurah}
          onClose={() => setShowMemSetup(false)}
          onStart={(cfg) => {
            setShowMemSetup(false);
            setMemConfig(cfg);
          }}
        />
      )}

      {/* ── Memorization session player ───────────────────────────────── */}
      {memConfig && (
        <MemorizationPlayer
          config={memConfig}
          onClose={() => { setMemConfig(null); setMemCurAyah(null); setHighlightedWord(null); }}
          onCurrentAyah={(s, a) => setMemCurAyah({ surah: s, ayah: a })}
        />
      )}

      {/* ── Page Tafsir Sheet ──────────────────────────────────────────── */}
      {showPageTafsir && (
        <PageTafsirSheet
          surahNum={currentSurah}
          currentPage={currentPage}
          arabicAyahs={arabicAyahs}
          onClose={() => setShowPageTafsir(false)}
        />
      )}

      {/* ── Page Translation Sheet ────────────────────────────────────── */}
      {showPageTranslation && (
        <PageTranslationSheet
          currentPage={currentPage}
          arabicAyahs={arabicAyahs}
          englishAyahs={englishAyahs}
          onClose={() => setShowPageTranslation(false)}
        />
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MUSHAF FONT PAGE — عارض الصفحة بخطوط KFGQPC
   ══════════════════════════════════════════════════════════════════════════ */
function MushafFontPage({
  pageNum, isActive, selectedAyahKey, highlightedWord, onWordTap, theme,
}: {
  pageNum: number;
  isActive: boolean;
  selectedAyahKey: string | null;
  highlightedWord: { surah: number; ayah: number; wordNum: number } | null;
  onWordTap?: (surahNum: number, ayahNum: number, clientX: number, clientY: number) => void;
  theme: ReadingTheme;
}) {
  const T = theme ?? READING_THEMES.gold;
  const [pageData, setPageData] = useState<PageData | null>(() => pageDataCache[pageNum] ?? null);
  const [fontReady, setFontReady] = useState(() => fontLoadedPages.has(pageNum));
  const base = import.meta.env.BASE_URL;

  /* Load page glyph data */
  useEffect(() => {
    if (!isActive) return;
    if (pageDataCache[pageNum]) { setPageData(pageDataCache[pageNum]); return; }
    fetch(`${base}quran/pages/p${pageNum}.json`)
      .then(r => r.json())
      .then((d: PageData) => { pageDataCache[pageNum] = d; setPageData(d); })
      .catch(() => {});
  }, [pageNum, isActive, base]);

  /* Load page font */
  useEffect(() => {
    if (!isActive) return;
    preloadSurahHeaderFont();
    if (fontLoadedPages.has(pageNum)) { setFontReady(true); return; }
    const fontName = `qpc-p${pageNum}`;
    const styleId  = `qpc-font-${pageNum}`;
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = `@font-face{font-family:"${fontName}";src:url("${base}quran/fonts/p${pageNum}.woff2")format("woff2");font-display:block;}`;
      document.head.appendChild(style);
    }
    document.fonts.load(`32px "${fontName}"`).then(() => {
      fontLoadedPages.add(pageNum); setFontReady(true);
    }).catch(() => setFontReady(true));
  }, [pageNum, isActive, base]);

  /* Placeholder while font/data loads — same background as content, no pop */
  if (!isActive || !pageData || !fontReady) {
    return <div className="flex-1" style={{ background: T.pageBg, minHeight: 0, display: 'flex', flexDirection: 'column' }} />;
  }

  const fontFamily = `"qpc-p${pageNum}", "me_quran", serif`;
  const selSurah   = selectedAyahKey ? parseInt(selectedAyahKey.split(':')[0], 10) : null;
  const selAyah    = selectedAyahKey ? parseInt(selectedAyahKey.split(':')[1], 10) : null;
  const hlSurah = highlightedWord?.surah ?? null;
  const hlAyah  = highlightedWord?.ayah  ?? null;

  /* If the page STARTS with a surah_name, pin ONLY the very first surah header
     and its immediately-following basmallah at the top.
     Any subsequent surah_name / basmallah lines (mid-page surahs) stay in their
     natural position inside the flow — renderInlineLine handles them correctly.
     Previous logic pulled ALL surah_name + ALL basmallah lines to the top,
     which caused pages with multiple surahs to show all headers then all
     basmallahs then all ayahs instead of the correct interleaved layout. */
  const pageStartsWithSurah = pageData.lines[0]?.t === 'surah_name';

  const topSurahLines = pageStartsWithSurah ? [pageData.lines[0]] : [];
  const topBasmalahs  = pageStartsWithSurah && pageData.lines[1]?.t === 'basmallah'
    ? [pageData.lines[1]]
    : [];
  const topCount  = topSurahLines.length + topBasmalahs.length;
  const flowLines = pageStartsWithSurah
    ? pageData.lines.slice(topCount)
    : pageData.lines;

  /* Inline renderers used when surah_name/basmallah appear mid-page */
  const renderInlineLine = (line: PageLine) => {
    if (line.t === 'surah_name') {
      const sNum  = line.s ?? 0;
      const glyph = SURAH_HEADER_GLYPH[sNum];
      if (glyph) return (
        <div key={`sn-${line.n}`} style={{ marginTop: '-10px', marginBottom: '-4px' }}>
          <SurahHeaderBanner glyph={glyph} />
        </div>
      );
      return (
        <div key={`sn-${line.n}`} style={{ textAlign: 'center', padding: '2px 0', marginTop: '-6px', marginBottom: '-4px' }}>
          <span style={{ fontFamily: "'Amiri', serif", fontSize: 'clamp(14px, 4vw, 22px)', color: T.frameDark, fontWeight: 700 }}>
            سورة {SURAH_NAMES[sNum] ?? ''}
          </span>
        </div>
      );
    }
    if (line.t === 'basmallah') {
      return (
        <div key={`bsm-${line.n}`} style={{ textAlign: 'center', fontFamily: fontFamily, fontSize: 'clamp(18px, 5vw, 32px)', lineHeight: 1, color: T.textColor, marginTop: '-14px', marginBottom: '10px' }}>
          <span style={{ userSelect: 'none' }}>&#xFDFD;</span>
        </div>
      );
    }
    /* Regular ayah line */
    const isCentered = line.c === 1 || line.w.length <= 4;
    return (
      <div key={`l-${line.n}`} style={{ display: 'flex', flexDirection: 'row', justifyContent: isCentered ? 'center' : 'space-between', alignItems: 'center', fontFamily, fontSize: 'clamp(18px, 5vw, 32px)', lineHeight: 1, direction: 'rtl', gap: isCentered ? '0.08em' : 0, color: T.textColor }}>
        {line.w.map(word => {
          const isAyahActive   = hlSurah === word.s && hlAyah === word.a;
          const isAyahSelected = selSurah === word.s && selAyah === word.a;
          const bg = isAyahActive ? T.activeBg : isAyahSelected ? T.selectBg : 'transparent';
          return (
            <span key={word.id} onClick={(e) => { e.stopPropagation(); onWordTap?.(word.s, word.a, e.clientX, e.clientY); }}
              style={{ cursor: 'pointer', background: bg, borderRadius: 4, padding: '0 1px', transition: 'background 0.15s ease', userSelect: 'none', WebkitUserSelect: 'none' }}>
              {word.t}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div
      className="flex-1"
      data-mushaf-page={pageNum}
      style={{
        background: T.pageBg,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        padding: '2px 14px 8px 14px',
        direction: 'rtl',
        boxSizing: 'border-box',
        boxShadow: '0 4px 20px rgba(28,58,86,0.10)',
        animation: 'mushafFadeIn 0.2s ease',
      }}
    >
      {/* ── Top surah banner (only when surah starts at page top) ── */}
      {topSurahLines.map(line => {
        const sNum  = line.s ?? 0;
        const glyph = SURAH_HEADER_GLYPH[sNum];
        if (glyph) return <SurahHeaderBanner key={`sn-${line.n}`} glyph={glyph} />;
        return (
          <div key={`sn-${line.n}`} style={{ flexShrink: 0, textAlign: 'center', padding: '3px 8px', marginBottom: '4px', border: `1px solid ${T.gold}73`, borderRadius: 4, background: `${T.gold}0F` }}>
            <span style={{ fontFamily: "'Amiri', serif", fontSize: 'clamp(12px, 3vw, 17px)', color: T.frameDark, fontWeight: 700 }}>
              سورة {SURAH_NAMES[sNum] ?? ''}
            </span>
          </div>
        );
      })}

      {/* ── Basmallah pinned below header (only when surah starts at page top) ── */}
      {topBasmalahs.map(line => (
        <div key={`bsm-${line.n}`} style={{ flexShrink: 0, textAlign: 'center', fontFamily: fontFamily, fontSize: 'clamp(18px, 5vw, 32px)', lineHeight: 1, color: T.textColor, padding: 0, marginTop: '-8px', marginBottom: '18px' }}>
          <span style={{ userSelect: 'none' }}>&#xFDFD;</span>
        </div>
      ))}

      {/* ── All remaining lines (or ALL lines if surah starts mid-page) ── */}
      <div style={{
        flexGrow: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: pageStartsWithSurah ? 'space-between' : 'space-evenly',
      }}>
      {flowLines.map(line => {
        /* Mid-page surah_name / basmallah — render inline in natural position */
        if (line.t === 'surah_name' || line.t === 'basmallah') return renderInlineLine(line);

        /* ── Regular ayah line ─────────────────────────────────────── */
        const isCentered = line.c === 1 || line.w.length <= 4;
        return (
          <div
            key={`l-${line.n}`}
            style={{
              display: 'flex',
              flexDirection: 'row',
              justifyContent: isCentered ? 'center' : 'space-between',
              alignItems: 'center',
              fontFamily,
              fontSize: 'clamp(18px, 5vw, 32px)',
              lineHeight: 1,
              direction: 'rtl',
              gap: isCentered ? '0.08em' : 0,
              color: T.textColor,
            }}
          >
            {line.w.map(word => {
              const isAyahActive   = hlSurah === word.s && hlAyah === word.a;
              const isAyahSelected = selSurah === word.s && selAyah === word.a;

              const bg = isAyahActive
                ? T.activeBg     /* gold — playing ayah */
                : isAyahSelected
                  ? T.selectBg   /* softer gold — tapped selection */
                  : 'transparent';

              return (
                <span
                  key={word.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onWordTap?.(word.s, word.a, e.clientX, e.clientY);
                  }}
                  style={{
                    cursor: 'pointer',
                    background: bg,
                    borderRadius: 4,
                    padding: '0 1px',
                    transition: 'background 0.15s ease',
                    userSelect: 'none',
                    WebkitUserSelect: 'none',
                  }}
                >
                  {word.t}
                </span>
              );
            })}
          </div>
        );
      })}
      </div>
    </div>
  );
}

/* ── First-visit tap hint ─────────────────────────────────────────────── */
function TapHint() {
  const [visible, setVisible] = useState(() => {
    try { return !localStorage.getItem('tapHintSeen'); } catch { return true; }
  });

  useEffect(() => {
    if (!visible) return;
    const t = setTimeout(() => {
      setVisible(false);
      try { localStorage.setItem('tapHintSeen', '1'); } catch {}
    }, 3000);
    return () => clearTimeout(t);
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className="fixed bottom-16 left-1/2 z-20 px-4 py-2 rounded-2xl text-xs font-semibold pointer-events-none"
      style={{
        transform: 'translateX(-50%)',
        background: 'rgba(28,58,86,0.85)',
        color: '#F5EFE4',
        backdropFilter: 'blur(4px)',
      }}
    >
      👆 اضغط على أي آية مباشرةً للتفسير والاستماع
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   PageTafsirSheet — تفسير آيات الصفحة الحالية
   ───────────────────────────────────────────────────────────────────────── */
const TAFSIR_EDITIONS = [
  { id: 'jalalayn',  label: 'الجلالين' },
  { id: 'ibn-kathir', label: 'ابن كثير' },
];

/* Cache: Record<"editionId_surahNum", Record<ayahNumStr, text>> */
const tafsirLocalCache: Record<string, Record<string, string>> = {};

async function loadLocalTafsir(edition: string, surahNum: number): Promise<Record<string, string>> {
  const key = `${edition}_${surahNum}`;
  if (tafsirLocalCache[key]) return tafsirLocalCache[key];
  const res = await fetch(`/quran/tafsir/${edition}/s${surahNum}.json`);
  const data: Record<string, string> = await res.json();
  tafsirLocalCache[key] = data;
  return data;
}

function PageTafsirSheet({
  surahNum, currentPage, arabicAyahs, onClose,
}: {
  surahNum: number;
  currentPage: number;
  arabicAyahs: ArabicAyah[];
  onClose: () => void;
}) {
  const [edition, setEdition] = useState(TAFSIR_EDITIONS[0].id);
  const [tafsirMap, setTafsirMap] = useState<Record<string, string>>({});
  const [loading, setLoading]    = useState(false);

  /* Ayahs that belong to the current page */
  const pageAyahs = arabicAyahs.filter(a => a.page === currentPage);

  useEffect(() => {
    setLoading(true);
    loadLocalTafsir(edition, surahNum)
      .then(data => { setTafsirMap(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [surahNum, edition]);

  return (
    <div className="fixed inset-0 z-50 flex flex-col" dir="rtl"
      style={{ background: 'rgba(10,22,34,0.55)', backdropFilter: 'blur(3px)' }}>
      {/* Sheet */}
      <div className="mt-auto flex flex-col rounded-t-3xl overflow-hidden"
        style={{ background: '#F7FAFC', maxHeight: '82vh' }}>

        {/* Handle + header */}
        <div className="flex-shrink-0 px-4 pt-3 pb-2">
          <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ background: '#B9CEDC' }} />
          <div className="flex items-center justify-between mb-2">
            <button onClick={onClose} className="p-1.5 rounded-full" style={{ background: '#E3EDF4' }}>
              <X size={16} style={{ color: '#1C3A56' }} />
            </button>
            <p className="font-bold" style={{ fontFamily: "'Amiri', serif", color: '#1C3A56', fontSize: 16 }}>
              تفسير الصفحة {toArabicNumerals(currentPage)}
            </p>
            <BookOpen size={18} style={{ color: '#3D77A6' }} />
          </div>

          {/* Edition picker */}
          <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            {TAFSIR_EDITIONS.map(e => (
              <button key={e.id} onClick={() => setEdition(e.id)}
                className="flex-shrink-0 px-3 py-1 rounded-full text-xs font-semibold transition-all"
                style={{
                  background: edition === e.id ? '#3D77A6' : '#E3EDF4',
                  color:      edition === e.id ? '#fff'     : '#1C3A56',
                }}>
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: '#D7E3EC', flexShrink: 0 }} />

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {loading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin"
                style={{ borderColor: '#3D77A633', borderTopColor: '#3D77A6' }} />
            </div>
          ) : pageAyahs.length === 0 ? (
            <p className="text-center py-10" style={{ color: '#8199AC', fontSize: 14 }}>
              لا توجد آيات في هذه الصفحة
            </p>
          ) : (
            pageAyahs.map(ayah => {
              const tafsirText = tafsirMap[String(ayah.numberInSurah)] ?? '';
              return (
                <div key={ayah.numberInSurah} className="rounded-2xl overflow-hidden"
                  style={{ boxShadow: '0 1px 8px rgba(28,58,86,0.08)' }}>
                  {/* Ayah Arabic */}
                  <div className="px-4 py-3" style={{ background: '#E3EDF4' }}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ background: '#3D77A6', color: '#fff' }}>
                        {toArabicNumerals(ayah.numberInSurah)}
                      </span>
                    </div>
                    <p className="text-right leading-loose" dir="rtl"
                      style={{ fontFamily: "'Amiri', serif", fontSize: 17, color: '#152A3D' }}>
                      {ayah.text}
                    </p>
                  </div>
                  {/* Tafsir */}
                  {tafsirText && (
                    <div className="px-4 py-3" style={{ background: '#fff' }}>
                      <p className="leading-relaxed text-right whitespace-pre-line" dir="rtl"
                        style={{ fontFamily: "'Cairo', sans-serif", fontSize: 13, color: '#1C3A56', lineHeight: 1.9 }}>
                        {tafsirText}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Tap backdrop to close */}
      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   PageTranslationSheet — ترجمة آيات الصفحة الحالية
   ───────────────────────────────────────────────────────────────────────── */
function PageTranslationSheet({
  currentPage, arabicAyahs, englishAyahs, onClose,
}: {
  currentPage: number;
  arabicAyahs:  ArabicAyah[];
  englishAyahs: EnglishAyah[];
  onClose: () => void;
}) {
  const pageAyahs = arabicAyahs.filter(a => a.page === currentPage);

  return (
    <div className="fixed inset-0 z-50 flex flex-col" dir="rtl"
      style={{ background: 'rgba(10,22,34,0.55)', backdropFilter: 'blur(3px)' }}>
      <div className="mt-auto flex flex-col rounded-t-3xl overflow-hidden"
        style={{ background: '#F7FAFC', maxHeight: '82vh' }}>

        {/* Handle + header */}
        <div className="flex-shrink-0 px-4 pt-3 pb-3">
          <div className="w-10 h-1 rounded-full mx-auto mb-3" style={{ background: '#B9CEDC' }} />
          <div className="flex items-center justify-between">
            <button onClick={onClose} className="p-1.5 rounded-full" style={{ background: '#E3EDF4' }}>
              <X size={16} style={{ color: '#1C3A56' }} />
            </button>
            <p className="font-bold" style={{ fontFamily: "'Amiri', serif", color: '#1C3A56', fontSize: 16 }}>
              ترجمة الصفحة {toArabicNumerals(currentPage)}
            </p>
            <Globe size={18} style={{ color: '#3D77A6' }} />
          </div>
        </div>

        <div style={{ height: 1, background: '#D7E3EC', flexShrink: 0 }} />

        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
          {pageAyahs.length === 0 ? (
            <p className="text-center py-10" style={{ color: '#8199AC', fontSize: 14 }}>
              جاري تحميل بيانات الآيات…
            </p>
          ) : (
            pageAyahs.map(ayah => {
              const enAyah = englishAyahs.find(e => e.numberInSurah === ayah.numberInSurah);
              return (
                <div key={ayah.numberInSurah} className="rounded-2xl overflow-hidden"
                  style={{ boxShadow: '0 1px 8px rgba(28,58,86,0.08)' }}>
                  {/* Arabic */}
                  <div className="px-4 py-3" style={{ background: '#E3EDF4' }}>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="text-xs px-2 py-0.5 rounded-full font-bold"
                        style={{ background: '#3D77A6', color: '#fff' }}>
                        {toArabicNumerals(ayah.numberInSurah)}
                      </span>
                    </div>
                    <p className="text-right leading-loose" dir="rtl"
                      style={{ fontFamily: "'Amiri', serif", fontSize: 17, color: '#152A3D' }}>
                      {ayah.text}
                    </p>
                  </div>
                  {/* English translation */}
                  {enAyah && (
                    <div className="px-4 py-3" style={{ background: '#fff' }}>
                      <p className="leading-relaxed" dir="ltr"
                        style={{ fontFamily: "'Cairo', sans-serif", fontSize: 13, color: '#1C3A56', lineHeight: 1.8 }}>
                        {enAyah.text}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      <div className="absolute inset-0 -z-10" onClick={onClose} />
    </div>
  );
}
