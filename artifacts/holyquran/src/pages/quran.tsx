import React, { useState, useMemo, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchSurahs, fetchThemesIndex, fetchSurahThemes, type AyahTheme } from '@/lib/api';
import { Link, useLocation } from 'wouter';
import { Search, X, ChevronLeft, BookOpen, Layers, Bookmark, ListTree } from 'lucide-react';
import { toArabicNumerals } from '@/lib/hijri';
import { useAppStore } from '@/lib/store';
import { prefetchPage } from '@/lib/page-prefetch';

/* ── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  gold:       'var(--ic-gold)',
  goldLight:  'var(--ic-gold-light)',
  brownDark:  'var(--ic-brown-dark)',
  brownMid:   'var(--ic-brown-mid)',
  navBg:      'var(--ic-nav-bg)',
  ivory:      'var(--ic-ivory)',
  ivoryDark:  'var(--ic-ivory-dark)',
  text:       'var(--ic-text)',
  subtext:    'var(--ic-subtext)',
  shadow:     'var(--ic-shadow)',
  card:       'var(--ic-card)',
};

/* ── Surah data ──────────────────────────────────────────────────────── */
const SURAH_JUZ: Record<number, number> = {
  1:1,2:1,3:3,4:4,5:6,6:7,7:8,8:9,9:10,10:11,11:11,12:12,13:13,14:13,
  15:14,16:14,17:15,18:15,19:16,20:16,21:17,22:17,23:18,24:18,25:18,
  26:19,27:19,28:20,29:20,30:21,31:21,32:21,33:21,34:22,35:22,36:22,
  37:23,38:23,39:23,40:24,41:24,42:25,43:25,44:25,45:25,46:26,47:26,
  48:26,49:26,50:26,51:26,52:27,53:27,54:27,55:27,56:27,57:27,58:28,
  59:28,60:28,61:28,62:28,63:28,64:28,65:28,66:28,67:29,68:29,69:29,
  70:29,71:29,72:29,73:29,74:29,75:29,76:29,77:29,78:30,79:30,80:30,
  81:30,82:30,83:30,84:30,85:30,86:30,87:30,88:30,89:30,90:30,91:30,
  92:30,93:30,94:30,95:30,96:30,97:30,98:30,99:30,100:30,101:30,102:30,
  103:30,104:30,105:30,106:30,107:30,108:30,109:30,110:30,111:30,112:30,
  113:30,114:30,
};

const ARABIC: Record<number, string> = {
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

const VERSES: Record<number, number> = {
  1:7,2:286,3:200,4:176,5:120,6:165,7:206,8:75,9:129,10:109,
  11:123,12:111,13:43,14:52,15:99,16:128,17:111,18:110,19:98,20:135,
  21:112,22:78,23:118,24:64,25:77,26:227,27:93,28:88,29:69,30:60,
  31:34,32:30,33:73,34:54,35:45,36:83,37:182,38:88,39:75,40:85,
  41:54,42:53,43:89,44:59,45:37,46:35,47:38,48:29,49:18,50:45,
  51:60,52:49,53:62,54:55,55:78,56:96,57:29,58:22,59:24,60:13,
  61:14,62:11,63:11,64:18,65:12,66:12,67:30,68:52,69:52,70:44,
  71:28,72:28,73:20,74:56,75:40,76:31,77:50,78:40,79:46,80:42,
  81:29,82:19,83:36,84:25,85:22,86:17,87:19,88:26,89:30,90:20,
  91:15,92:21,93:11,94:8,95:8,96:19,97:5,98:8,99:8,100:11,
  101:11,102:8,103:3,104:9,105:5,106:4,107:7,108:3,109:6,110:3,
  111:5,112:4,113:5,114:6,
};

/* Start page for each surah (Mushaf Madina) */
const START_PAGE: Record<number, number> = {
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

/* Juz names in Arabic */
const JUZ_NAMES: string[] = [
  'الجزء الأول','الجزء الثاني','الجزء الثالث','الجزء الرابع','الجزء الخامس',
  'الجزء السادس','الجزء السابع','الجزء الثامن','الجزء التاسع','الجزء العاشر',
  'الجزء الحادي عشر','الجزء الثاني عشر','الجزء الثالث عشر','الجزء الرابع عشر','الجزء الخامس عشر',
  'الجزء السادس عشر','الجزء السابع عشر','الجزء الثامن عشر','الجزء التاسع عشر','الجزء العشرون',
  'الجزء الحادي والعشرون','الجزء الثاني والعشرون','الجزء الثالث والعشرون','الجزء الرابع والعشرون','الجزء الخامس والعشرون',
  'الجزء السادس والعشرون','الجزء السابع والعشرون','الجزء الثامن والعشرون','الجزء التاسع والعشرون','الجزء الثلاثون',
];

/* First surah in each Juz */
const JUZ_FIRST_SURAH: Record<number, { surah: number; name: string }> = {
  1:{surah:1,name:'الفاتحة'},2:{surah:2,name:'البقرة'},3:{surah:2,name:'البقرة'},
  4:{surah:3,name:'آل عمران'},5:{surah:4,name:'النساء'},6:{surah:4,name:'النساء'},
  7:{surah:5,name:'المائدة'},8:{surah:6,name:'الأنعام'},9:{surah:7,name:'الأعراف'},
  10:{surah:8,name:'الأنفال'},11:{surah:9,name:'التوبة'},12:{surah:11,name:'هود'},
  13:{surah:12,name:'يوسف'},14:{surah:15,name:'الحجر'},15:{surah:17,name:'الإسراء'},
  16:{surah:18,name:'الكهف'},17:{surah:21,name:'الأنبياء'},18:{surah:23,name:'المؤمنون'},
  19:{surah:25,name:'الفرقان'},20:{surah:27,name:'النمل'},21:{surah:29,name:'العنكبوت'},
  22:{surah:33,name:'الأحزاب'},23:{surah:36,name:'يس'},24:{surah:39,name:'الزمر'},
  25:{surah:41,name:'فصلت'},26:{surah:46,name:'الأحقاف'},27:{surah:51,name:'الذاريات'},
  28:{surah:58,name:'المجادلة'},29:{surah:67,name:'الملك'},30:{surah:78,name:'النبأ'},
};

/* ════════════════════════════════════════════════════════════════════════ */
type TabType = 'surahs' | 'juz' | 'bookmarks' | 'themes';

/* ── Arabic normalization (strip diacritics + unify alef/teh/ya variants) */
const DIAC_RE  = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/g;
const DIAC_ONE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED]/;
function normalizeAr(s: string) {
  return s.replace(DIAC_RE, '')
    .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
    .replace(/\u0629/g, '\u0647')
    .replace(/\u0649/g, '\u064A');
}
function buildNormMap(orig: string): { norm: string; map: number[] } {
  const map: number[] = [];
  let norm = '';
  for (let i = 0; i < orig.length; i++) {
    if (!DIAC_ONE.test(orig[i])) {
      norm += orig[i].replace(/[\u0622\u0623\u0625\u0671]/, '\u0627').replace(/\u0629/, '\u0647').replace(/\u0649/, '\u064A');
      map.push(i);
    }
  }
  return { norm, map };
}

/* ── Highlight matching text (normalization-aware) ─────────────────────── */
function HighlightText({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const nq = normalizeAr(query);
  const { norm, map } = buildNormMap(text);
  const idx = norm.indexOf(nq);
  if (idx === -1) return <>{text}</>;
  const origStart = map[idx];
  const origEnd   = idx + nq.length - 1 < map.length ? map[idx + nq.length - 1] + 1 : text.length;
  return (
    <>
      {text.slice(0, origStart)}
      <span style={{ background: '#3D77A622', color: '#3D77A6', fontWeight: 700, borderRadius: 3, padding: '0 1px' }}>
        {text.slice(origStart, origEnd)}
      </span>
      {text.slice(origEnd)}
    </>
  );
}

/* ── Local full-Quran search cache ─────────────────────────────────────── */
let quranDataCache: any[] | null = null;
async function loadQuranData(base: string): Promise<any[]> {
  if (quranDataCache) return quranDataCache;
  const res = await fetch(`${base}quran/arabic.json`);
  quranDataCache = await res.json();
  return quranDataCache!;
}

export default function QuranList() {
  const { data: surahs, isLoading } = useQuery({
    queryKey: ['surahs'],
    queryFn: fetchSurahs,
  });

  const { bookmarks, lastRead } = useAppStore();
  const [, navigate] = useLocation();
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('surahs');

  /* ── Thematic index (الفهرس الموضوعي) ───────────────────────────────── */
  const { data: themesIndex } = useQuery({
    queryKey: ['themes-index'],
    queryFn: fetchThemesIndex,
    enabled: activeTab === 'themes',
  });
  const [expandedThemeSurah, setExpandedThemeSurah] = useState<number | null>(null);
  const [themesCache, setThemesCache] = useState<Record<number, AyahTheme[]>>({});
  const [themesLoadingSurah, setThemesLoadingSurah] = useState<number | null>(null);
  const [themeSearch, setThemeSearch] = useState('');

  const toggleThemeSurah = async (surahNumber: number) => {
    if (expandedThemeSurah === surahNumber) {
      setExpandedThemeSurah(null);
      return;
    }
    setExpandedThemeSurah(surahNumber);
    if (!themesCache[surahNumber]) {
      setThemesLoadingSurah(surahNumber);
      try {
        const themes = await fetchSurahThemes(surahNumber);
        setThemesCache(prev => ({ ...prev, [surahNumber]: themes }));
      } finally {
        setThemesLoadingSurah(null);
      }
    }
  };

  /* ── Ayah text search (local, no internet needed) ──────────────────── */
  const [ayahResults, setAyahResults] = useState<any[]>([]);
  const [ayahLoading, setAyahLoading] = useState(false);
  const [ayahError,   setAyahError]   = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isArabic = (s: string) => /[\u0600-\u06FF]/.test(s);

  useEffect(() => {
    const q = search.trim();
    if (!q || !isArabic(q) || q.length < 3) { setAyahResults([]); setAyahLoading(false); return; }
    if (debounceRef.current) clearTimeout(debounceRef.current);
    setAyahLoading(true);
    debounceRef.current = setTimeout(async () => {
      setAyahError(false);
      try {
        const base   = import.meta.env.BASE_URL ?? '/';
        const data   = await loadQuranData(base);
        const nq     = normalizeAr(q);
        const matches: any[] = [];
        for (const surah of data) {
          for (const ayah of surah.ayahs ?? []) {
            if (normalizeAr(ayah.text ?? '').includes(nq)) {
              matches.push({ surah, numberInSurah: ayah.numberInSurah, page: ayah.page, text: ayah.text });
              if (matches.length >= 60) break;
            }
          }
          if (matches.length >= 60) break;
        }
        setAyahResults(matches);
      } catch { setAyahError(true); }
      finally  { setAyahLoading(false); }
    }, 400);
    return () => { if (debounceRef.current) clearTimeout(debounceRef.current); };
  }, [search]);

  const goToAyah = (surahNum: number, page: number) => {
    sessionStorage.setItem('surahTargetPage', String(page));
    navigate(`/quran/${surahNum}`);
  };

  const filtered = useMemo(() => {
    if (!surahs) return [];
    if (!search) return surahs;
    const q = search.toLowerCase();
    return surahs.filter((s: any) =>
      s.englishName.toLowerCase().includes(q) ||
      (ARABIC[s.number] || '').includes(search) ||
      String(s.number).includes(q)
    );
  }, [surahs, search]);

  /* Group surahs by Juz */
  const surahsByJuz = useMemo(() => {
    const groups: Record<number, number[]> = {};
    for (let i = 1; i <= 114; i++) {
      const j = SURAH_JUZ[i];
      if (!groups[j]) groups[j] = [];
      groups[j].push(i);
    }
    return groups;
  }, []);

  const tabs: { id: TabType; label: string; icon: any }[] = [
    { id: 'surahs', label: 'السور', icon: BookOpen },
    { id: 'juz', label: 'الأجزاء', icon: Layers },
    { id: 'themes', label: 'الموضوعات', icon: ListTree },
    { id: 'bookmarks', label: 'المرجعية', icon: Bookmark },
  ];

  const filteredThemesIndex = useMemo(() => {
    if (!themesIndex) return [];
    if (!themeSearch.trim()) return themesIndex;
    const q = themeSearch.trim();
    return themesIndex.filter(entry => (ARABIC[entry.surahNumber] || '').includes(q) || String(entry.surahNumber).includes(q));
  }, [themesIndex, themeSearch]);

  return (
    <div dir="rtl" className="min-h-screen" style={{ background: C.ivory, fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Header ─────────────────────────────────────────────────────── */}
      <div
        className="sticky top-0 z-20 px-4 pt-3 pb-2"
        style={{
          background: C.ivory,
          borderBottom: `1px solid rgba(61,119,166,0.12)`,
        }}
      >
        {/* Title + Search */}
        {showSearch ? (
          <div
            className="flex items-center gap-3 px-4 py-2.5 rounded-2xl mb-3"
            style={{ background: C.card, boxShadow: `0 2px 12px ${C.shadow}` }}
          >
            <Search size={16} style={{ color: C.subtext, flexShrink: 0 }} />
            <input
              autoFocus
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="ابحث في القرآن الكريم..."
              className="flex-1 bg-transparent outline-none text-sm"
              style={{ fontFamily: "'Cairo', sans-serif", color: C.text }}
            />
            <button onClick={() => { setShowSearch(false); setSearch(''); }}>
              <X size={17} style={{ color: C.subtext }} />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between mb-3">
            <h1 className="font-bold text-xl font-serif" style={{ color: C.text }}>
              القرآن الكريم
            </h1>
            <button
              onClick={() => setShowSearch(true)}
              className="w-9 h-9 flex items-center justify-center rounded-xl"
              style={{ background: `var(--ic-gold-14)`, color: C.gold }}
            >
              <Search size={18} />
            </button>
          </div>
        )}

        {/* ── Tabs — السور / الأجزاء / المرجعية ──────────────────────── */}
        <div className="flex gap-2">
          {tabs.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-2xl font-semibold transition-all"
                style={{
                  background: isActive ? C.navBg : C.card,
                  color: isActive ? '#fff' : C.subtext,
                  fontSize: 13,
                  boxShadow: `0 1px 6px ${C.shadow}`,
                }}
              >
                <Icon size={15} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Content ────────────────────────────────────────────────────── */}

      {/* ── Ayah search results (shown when searching Arabic text) ──────── */}
      {showSearch && search && isArabic(search) && (
        <div className="px-4 py-3">
          {/* Surah name matches */}
          {filtered.length > 0 && (
            <div className="mb-4">
              <p className="text-xs font-bold mb-2 px-1" style={{ color: C.subtext }}>السور</p>
              <div className="space-y-2">
                {filtered.slice(0, 5).map((s: any) => (
                  <Link key={s.number} href={`/quran/${s.number}`}>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer"
                      style={{ background: C.card, boxShadow: `0 1px 6px ${C.shadow}` }}>
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 font-bold"
                        style={{ background: `var(--ic-gold-14)`, color: C.gold, fontFamily: "'Amiri', serif", fontSize: 13 }}>
                        {s.number}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm" style={{ color: C.text, fontFamily: "'Amiri', serif" }}>
                          <HighlightText text={ARABIC[s.number] || ''} query={search} />
                        </p>
                        <p style={{ fontSize: 11, color: C.subtext }}>{s.englishName} · {VERSES[s.number]} آية</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Ayah text matches */}
          <div>
            <div className="flex items-center justify-between px-1 mb-2">
              <p className="text-xs font-bold" style={{ color: C.subtext }}>
                نتائج البحث في الآيات
              </p>
              {ayahResults.length > 0 && (
                <p className="text-xs" style={{ color: C.subtext }}>
                  {toArabicNumerals(ayahResults.length)} نتيجة
                </p>
              )}
            </div>

            {ayahLoading && (
              <div className="flex justify-center py-10">
                <div className="w-8 h-8 rounded-full border-4 animate-spin"
                  style={{ borderColor: `var(--ic-gold-33)`, borderTopColor: C.gold }} />
              </div>
            )}

            {ayahError && (
              <div className="text-center py-10" style={{ color: C.subtext }}>
                <p className="text-xl mb-1">⚠️</p>
                <p className="text-xs">تعذّر الاتصال. تحقق من الإنترنت وأعد المحاولة.</p>
              </div>
            )}

            {isArabic(search) && search.trim().length > 0 && search.trim().length < 3 && (
              <div className="text-center py-8" style={{ color: C.subtext }}>
                <p className="text-xs">أدخل ٣ أحرف على الأقل للبحث في الآيات</p>
              </div>
            )}

            {!ayahLoading && !ayahError && ayahResults.length === 0 && search.trim().length >= 3 && isArabic(search) && (
              <div className="text-center py-10" style={{ color: C.subtext }}>
                <p className="text-2xl mb-1">🔍</p>
                <p className="text-xs">لا توجد آيات تحتوي على «{search}»</p>
              </div>
            )}

            <div className="space-y-2">
              {ayahResults.map((match: any) => (
                <button
                  key={`${match.surah.number}-${match.numberInSurah}`}
                  onClick={() => goToAyah(match.surah.number, match.page)}
                  className="w-full text-right rounded-2xl overflow-hidden transition-all active:scale-[0.99]"
                  style={{ background: C.card, boxShadow: `0 1px 8px ${C.shadow}` }}
                >
                  {/* Surah + ayah info */}
                  <div className="flex items-center gap-2 px-4 pt-3 pb-1.5">
                    <div className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                      style={{ background: C.navBg, color: '#fff', fontFamily: "'Amiri', serif", fontSize: 11, fontWeight: 700 }}>
                      {toArabicNumerals(match.numberInSurah)}
                    </div>
                    <span className="font-bold text-xs" style={{ color: C.gold, fontFamily: "'Amiri', serif" }}>
                      {ARABIC[match.surah.number] || match.surah.name}
                    </span>
                    <span className="text-[10px]" style={{ color: C.subtext }}>
                      آية {toArabicNumerals(match.numberInSurah)} · ص{toArabicNumerals(match.page)}
                    </span>
                  </div>
                  {/* Ayah text */}
                  <p
                    dir="rtl"
                    className="px-4 pb-3 leading-relaxed text-right line-clamp-3"
                    style={{ fontSize: 15, fontFamily: "'Amiri', serif", lineHeight: 2.0, color: '#16283A' }}
                  >
                    <HighlightText text={match.text} query={search} />
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── Normal tab content (only when not in ayah-search mode) ─────── */}
      {!(showSearch && search && isArabic(search)) && (
      isLoading ? (
        <div className="flex justify-center items-center py-32">
          <div
            className="w-10 h-10 rounded-full border-4 border-t-transparent animate-spin"
            style={{ borderColor: `var(--ic-gold-33)`, borderTopColor: C.gold }}
          />
        </div>
      ) : (
        <>
          {/* ── Tab: السور ─────────────────────────────────────────── */}
          {activeTab === 'surahs' && (
            <div className="px-4 py-3 space-y-2">
              {/* Last read card */}
              {lastRead && (
                <Link href={`/quran/${lastRead.surahNumber}`}>
                  <div
                    onTouchStart={() => lastRead.page && prefetchPage(lastRead.page, import.meta.env.BASE_URL)}
                    onMouseEnter={() => lastRead.page && prefetchPage(lastRead.page, import.meta.env.BASE_URL)}
                    className="flex items-center gap-3 px-4 py-3 mb-3 rounded-2xl cursor-pointer"
                    style={{
                      background: `linear-gradient(135deg, ${C.navBg}, ${C.brownMid})`,
                      boxShadow: `0 4px 16px rgba(28,58,86,0.25)`,
                    }}
                  >
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.15)' }}>
                      <BookOpen size={18} color="#fff" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-sm text-white">متابعة القراءة</p>
                      <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.7)' }}>
                        {ARABIC[lastRead.surahNumber]} · الآية {toArabicNumerals(lastRead.ayahNumber)}
                        {lastRead.page ? ` · ص${toArabicNumerals(lastRead.page)}` : ''}
                      </p>
                    </div>
                    <ChevronLeft size={16} style={{ color: 'rgba(255,255,255,0.6)' }} />
                  </div>
                </Link>
              )}

              {filtered.map((surah: any) => {
                const isMeccan = surah.revelationType === 'Meccan';
                const juz = SURAH_JUZ[surah.number] ?? 1;
                const arabicName = ARABIC[surah.number] || '';
                const verses = VERSES[surah.number] || 0;
                const startPage = START_PAGE[surah.number] || 1;

                return (
                  <Link key={surah.number} href={`/quran/${surah.number}`}>
                    <div
                      onTouchStart={() => prefetchPage(startPage, import.meta.env.BASE_URL)}
                      onMouseEnter={() => prefetchPage(startPage, import.meta.env.BASE_URL)}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-all active:scale-[0.99]"
                      style={{
                        background: C.card,
                        borderRadius: 18,
                        boxShadow: `0 1px 8px ${C.shadow}`,
                      }}
                    >
                      {/* Number */}
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold"
                        style={{ background: `var(--ic-gold-14)`, color: C.gold, fontFamily: "'Amiri', serif", fontSize: 14 }}
                      >
                        {surah.number}
                      </div>

                      {/* Names */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold" style={{ fontSize: 15, color: C.text, fontFamily: "'Amiri', serif" }}>
                            {arabicName}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full"
                            style={{
                              background: isMeccan ? 'var(--ic-gold-18)' : 'var(--ic-gold-14)',
                              color: isMeccan ? C.gold : C.brownMid,
                            }}
                          >
                            {isMeccan ? 'مكية' : 'مدنية'}
                          </span>
                        </div>
                        <p style={{ fontSize: 11, color: C.subtext, marginTop: 2 }}>
                          {surah.englishName} · {verses} آية · ص{toArabicNumerals(startPage)}
                        </p>
                      </div>

                      {/* Juz */}
                      <div
                        className="w-10 h-10 flex items-center justify-center rounded-2xl font-bold shrink-0"
                        style={{ background: C.navBg, color: '#fff', fontFamily: "'Amiri', serif", fontSize: 14 }}
                      >
                        {juz}
                      </div>
                    </div>
                  </Link>
                );
              })}

              {filtered.length === 0 && (
                <div className="flex flex-col items-center py-24 gap-3">
                  <span style={{ fontSize: 40 }}>🔍</span>
                  <p className="font-serif" style={{ color: C.subtext }}>لا توجد نتائج لـ «{search}»</p>
                </div>
              )}
            </div>
          )}

          {/* ── Tab: الأجزاء ───────────────────────────────────────── */}
          {activeTab === 'juz' && (
            <div className="px-4 py-3 space-y-3">
              {Array.from({ length: 30 }, (_, i) => i + 1).map(juzNum => {
                const firstSurah = JUZ_FIRST_SURAH[juzNum];
                const surahsInJuz = surahsByJuz[juzNum] || [];
                return (
                  <div key={juzNum}>
                    {/* Juz header */}
                    <div
                      className="flex items-center gap-3 px-4 py-3 rounded-2xl mb-2"
                      style={{
                        background: `linear-gradient(135deg, ${C.navBg}, ${C.brownMid})`,
                        boxShadow: `0 2px 12px ${C.shadow}`,
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center font-bold"
                        style={{ background: 'rgba(255,255,255,0.15)', color: C.goldLight, fontFamily: "'Amiri', serif", fontSize: 16 }}
                      >
                        {toArabicNumerals(juzNum)}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-sm text-white">{JUZ_NAMES[juzNum - 1]}</p>
                        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.65)' }}>
                          يبدأ بسورة {firstSurah?.name} · {surahsInJuz.length} سورة
                        </p>
                      </div>
                    </div>

                    {/* Surahs in this Juz */}
                    <div className="grid grid-cols-2 gap-2 pr-2">
                      {surahsInJuz.map(sNum => (
                        <Link key={sNum} href={`/quran/${sNum}`}>
                          <div
                            className="flex items-center gap-2 px-3 py-2.5 rounded-xl cursor-pointer transition-all active:scale-[0.98]"
                            style={{ background: C.card, boxShadow: `0 1px 6px ${C.shadow}` }}
                          >
                            <span
                              className="font-bold"
                              style={{ fontSize: 11, color: C.gold, fontFamily: "'Amiri', serif", width: 22, textAlign: 'center' }}
                            >
                              {sNum}
                            </span>
                            <span className="font-bold truncate" style={{ fontSize: 12, color: C.text, fontFamily: "'Amiri', serif" }}>
                              {ARABIC[sNum]}
                            </span>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Tab: الموضوعات (Thematic index) ───────────────────── */}
          {activeTab === 'themes' && (
            <div className="px-4 py-3 space-y-2">
              <div
                className="flex items-center gap-3 px-4 py-2.5 rounded-2xl mb-1"
                style={{ background: C.card, boxShadow: `0 1px 6px ${C.shadow}` }}
              >
                <Search size={16} style={{ color: C.subtext, flexShrink: 0 }} />
                <input
                  value={themeSearch}
                  onChange={e => setThemeSearch(e.target.value)}
                  placeholder="ابحث عن سورة لعرض موضوعاتها..."
                  className="flex-1 bg-transparent outline-none text-sm"
                  style={{ fontFamily: "'Cairo', sans-serif", color: C.text }}
                />
              </div>

              {!themesIndex && (
                <div className="flex justify-center items-center py-20">
                  <div
                    className="w-8 h-8 rounded-full border-4 border-t-transparent animate-spin"
                    style={{ borderColor: `var(--ic-gold-33)`, borderTopColor: C.gold }}
                  />
                </div>
              )}

              {filteredThemesIndex.map(entry => {
                const isExpanded = expandedThemeSurah === entry.surahNumber;
                const themes = themesCache[entry.surahNumber];
                const isLoadingThis = themesLoadingSurah === entry.surahNumber;
                return (
                  <div key={entry.surahNumber} style={{ borderRadius: 18, overflow: 'hidden', boxShadow: `0 1px 8px ${C.shadow}` }}>
                    <button
                      onClick={() => toggleThemeSurah(entry.surahNumber)}
                      className="w-full flex items-center gap-3 px-4 py-3 text-right"
                      style={{ background: C.card }}
                    >
                      <div
                        className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 font-bold"
                        style={{ background: `var(--ic-gold-14)`, color: C.gold, fontFamily: "'Amiri', serif", fontSize: 14 }}
                      >
                        {entry.surahNumber}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold" style={{ fontSize: 15, color: C.text, fontFamily: "'Amiri', serif" }}>
                          {ARABIC[entry.surahNumber] || ''}
                        </p>
                        <p style={{ fontSize: 11, color: C.subtext, marginTop: 2 }}>
                          {toArabicNumerals(entry.count)} موضوع
                        </p>
                      </div>
                      <ChevronLeft
                        size={16}
                        style={{ color: C.subtext, transform: isExpanded ? 'rotate(-90deg)' : 'none', transition: 'transform 0.15s' }}
                      />
                    </button>

                    {isExpanded && (
                      <div style={{ background: C.ivoryDark }}>
                        {isLoadingThis && (
                          <div className="flex justify-center py-6">
                            <div
                              className="w-6 h-6 rounded-full border-4 border-t-transparent animate-spin"
                              style={{ borderColor: `var(--ic-gold-33)`, borderTopColor: C.gold }}
                            />
                          </div>
                        )}
                        {themes && themes.map((t, idx) => (
                          <button
                            key={idx}
                            onClick={() => goToAyah(entry.surahNumber, t.page)}
                            className="w-full flex items-start gap-3 px-4 py-3 text-right border-t"
                            style={{ borderColor: 'rgba(61,119,166,0.1)' }}
                          >
                            <div
                              className="mt-0.5 px-2 py-0.5 rounded-full shrink-0"
                              style={{ background: `var(--ic-gold-14)`, color: C.gold, fontSize: 10, fontWeight: 700 }}
                            >
                              {t.ayahFrom === t.ayahTo
                                ? `آية ${toArabicNumerals(t.ayahFrom)}`
                                : `آية ${toArabicNumerals(t.ayahFrom)}-${toArabicNumerals(t.ayahTo)}`}
                            </div>
                            <p className="flex-1" style={{ fontSize: 13, color: C.text }}>
                              {t.theme}
                            </p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* ── Tab: المرجعية (Bookmarks) ──────────────────────────── */}
          {activeTab === 'bookmarks' && (
            <div className="px-4 py-3">
              {bookmarks.length === 0 ? (
                <div className="flex flex-col items-center py-20 gap-4">
                  <div
                    className="w-16 h-16 rounded-full flex items-center justify-center"
                    style={{ background: `var(--ic-gold-14)` }}
                  >
                    <Bookmark size={28} style={{ color: C.gold }} />
                  </div>
                  <p className="font-serif text-center" style={{ color: C.subtext, fontSize: 14 }}>
                    لا توجد إشارات مرجعية بعد
                  </p>
                  <p className="text-center" style={{ fontSize: 12, color: C.subtext }}>
                    اضغط على أي آية أثناء القراءة لإضافتها
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  {bookmarks.map((bm, idx) => (
                    <Link key={idx} href={`/quran/${bm.surahNumber}`}>
                      <div
                        className="flex items-center gap-3 px-4 py-3 rounded-2xl cursor-pointer"
                        style={{ background: C.card, boxShadow: `0 1px 8px ${C.shadow}` }}
                      >
                        <div
                          className="w-9 h-9 rounded-xl flex items-center justify-center"
                          style={{ background: `var(--ic-gold-14)` }}
                        >
                          <Bookmark size={16} style={{ color: C.gold }} />
                        </div>
                        <div className="flex-1">
                          <p className="font-bold text-sm" style={{ color: C.text, fontFamily: "'Amiri', serif" }}>
                            {ARABIC[bm.surahNumber] || `سورة ${bm.surahNumber}`}
                          </p>
                          <p style={{ fontSize: 11, color: C.subtext }}>
                            الآية {toArabicNumerals(bm.ayahNumber)}
                          </p>
                        </div>
                        <ChevronLeft size={16} style={{ color: C.subtext }} />
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      ))
      }
    </div>
  );
}
