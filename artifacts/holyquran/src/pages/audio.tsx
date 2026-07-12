import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchReciters } from '@/lib/api';
import { Play, Pause, ChevronDown, Search, Music2, X, Headphones, Download, Check, Loader2, Trash2, WifiOff } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { toArabicNumerals } from '@/lib/hijri';
import { saveAudio, loadAudio, getAllStoredKeys, deleteAudio, makeKey } from '@/lib/audio-storage';

/* ── Design tokens ──────────────────────────────────────────────────────── */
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
  shadowLg:   'var(--ic-shadow-lg)',
  card:       'var(--ic-card)',
};

/* Islamic card color palettes — matching the reference design */
const CARD_PALETTES = [
  '#B8892A', // amber gold
  '#1B5C58', // dark teal
  '#7B1C2E', // crimson
  '#4A6B3A', // olive green
  '#1A2B4A', // dark navy
  '#1A4A4A', // deep teal
  '#6B3A1A', // burnt sienna
  '#2E1A4A', // deep purple
  '#1A4A2E', // forest green
  '#4A1A2E', // wine
  '#2A3A5A', // steel blue
  '#5A3A1A', // saddle brown
];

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

const SURAH_TYPE: Record<number, 'مكية' | 'مدنية'> = {
  1:'مكية',2:'مدنية',3:'مدنية',4:'مدنية',5:'مدنية',6:'مكية',7:'مكية',8:'مدنية',9:'مدنية',10:'مكية',
  11:'مكية',12:'مكية',13:'مدنية',14:'مكية',15:'مكية',16:'مكية',17:'مكية',18:'مكية',19:'مكية',20:'مكية',
  21:'مكية',22:'مدنية',23:'مكية',24:'مدنية',25:'مكية',26:'مكية',27:'مكية',28:'مكية',29:'مكية',30:'مكية',
  31:'مكية',32:'مكية',33:'مدنية',34:'مكية',35:'مكية',36:'مكية',37:'مكية',38:'مكية',39:'مكية',40:'مكية',
  41:'مكية',42:'مكية',43:'مكية',44:'مكية',45:'مكية',46:'مكية',47:'مدنية',48:'مدنية',49:'مدنية',50:'مكية',
  51:'مكية',52:'مكية',53:'مكية',54:'مكية',55:'مدنية',56:'مكية',57:'مدنية',58:'مدنية',59:'مدنية',60:'مدنية',
  61:'مدنية',62:'مدنية',63:'مدنية',64:'مدنية',65:'مدنية',66:'مدنية',67:'مكية',68:'مكية',69:'مكية',70:'مكية',
  71:'مكية',72:'مكية',73:'مكية',74:'مكية',75:'مكية',76:'مدنية',77:'مكية',78:'مكية',79:'مكية',80:'مكية',
  81:'مكية',82:'مكية',83:'مكية',84:'مكية',85:'مكية',86:'مكية',87:'مكية',88:'مكية',89:'مكية',90:'مكية',
  91:'مكية',92:'مكية',93:'مكية',94:'مكية',95:'مكية',96:'مكية',97:'مكية',98:'مدنية',99:'مدنية',100:'مكية',
  101:'مكية',102:'مكية',103:'مكية',104:'مكية',105:'مكية',106:'مكية',107:'مكية',108:'مكية',109:'مكية',110:'مدنية',
  111:'مكية',112:'مكية',113:'مكية',114:'مكية',
};

const VERSE_COUNT: Record<number, number> = {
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

/* ════════════════════════════════════════════════════════════════════════ */
export default function Audio() {
  const { data: reciters, isLoading: loadingReciters } = useQuery({
    queryKey: ['reciters'], queryFn: fetchReciters,
  });

  const { selectedReciter, setSelectedReciter } = useAppStore();
  const [search, setSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [surahSearch, setSurahSearch] = useState('');
  const [playingSurah, setPlayingSurah] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  /* Refs to avoid stale closures in audio event listeners */
  const playingSurahRef = useRef<number | null>(null);
  const autoPlayRef = useRef(true);
  const bestMoshafRef = useRef<any>(null);

  /* ── Offline storage state ───────────────────────────────────────────── */
  const [downloading, setDownloading] = useState<Record<number, number>>({});
  const [storedKeys,  setStoredKeys]  = useState<Set<string>>(new Set());
  const blobUrls = useRef<Record<string, string>>({});

  /* ── Set default reciter (الحصري مرتل) when none chosen ─────────────── */
  useEffect(() => {
    if (!reciters || selectedReciter) return;
    // Find محمود الحصري with moshaf مرتل
    const husary = reciters.find((r: any) => r.name.includes('الحصري'));
    if (!husary) return;
    // Prefer the moshaf named مرتل, fall back to first
    const murattal = husary.moshaf?.find((m: any) =>
      m.name.includes('مرتل') || m.name.toLowerCase().includes('murattal')
    ) || husary.moshaf?.[0];
    if (murattal) {
      setSelectedReciter({ ...husary, moshaf: husary.moshaf });
    }
  }, [reciters, selectedReciter, setSelectedReciter]);

  /* Load which surahs are already stored on mount */
  useEffect(() => {
    getAllStoredKeys().then(keys => setStoredKeys(new Set(keys))).catch(() => {});
    return () => {
      Object.values(blobUrls.current).forEach(u => URL.revokeObjectURL(u));
    };
  }, []);

  const isStored = (surahNum: number) =>
    bestMoshaf ? storedKeys.has(makeKey(bestMoshaf.server, surahNum)) : false;

  /* Download surah → fetch blob → save to IndexedDB for offline playback only */
  const handleDownloadSurah = async (e: React.MouseEvent, surahNum: number) => {
    e.stopPropagation();
    if (!bestMoshaf || downloading[surahNum] !== undefined) return;
    const url = `${bestMoshaf.server}${String(surahNum).padStart(3, '0')}.mp3`;
    const key = makeKey(bestMoshaf.server, surahNum);
    setDownloading(prev => ({ ...prev, [surahNum]: 0 }));
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('fetch failed');
      const total  = Number(res.headers.get('content-length') ?? 0);
      const reader = res.body!.getReader();
      const chunks: Uint8Array[] = [];
      let received = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        received += value.length;
        if (total > 0) setDownloading(prev => ({ ...prev, [surahNum]: Math.round((received / total) * 100) }));
      }
      const blob = new Blob(chunks as BlobPart[], { type: 'audio/mpeg' });
      await saveAudio(key, blob);
      setStoredKeys(prev => new Set([...prev, key]));
    } catch {
      /* Silently fail — do not redirect or open external links */
    } finally {
      setDownloading(prev => { const n = { ...prev }; delete n[surahNum]; return n; });
    }
  };

  /* Delete surah from IndexedDB */
  const handleDeleteStored = async (e: React.MouseEvent, surahNum: number) => {
    e.stopPropagation();
    if (!bestMoshaf) return;
    const key = makeKey(bestMoshaf.server, surahNum);
    await deleteAudio(key);
    if (blobUrls.current[key]) { URL.revokeObjectURL(blobUrls.current[key]); delete blobUrls.current[key]; }
    setStoredKeys(prev => { const n = new Set(prev); n.delete(key); return n; });
    if (playingSurah === surahNum) { audioRef.current?.pause(); setPlayingSurah(null); }
  };

  const surahs = useMemo(() =>
    Array.from({ length: 114 }, (_, i) => ({
      number: i + 1,
      name: SURAH_NAMES[i + 1] || `سورة ${i + 1}`,
      verses: VERSE_COUNT[i + 1] || 0,
    })), []);

  const filteredReciters = useMemo(() => {
    if (!reciters) return [];
    return search ? reciters.filter((r: any) => r.name.includes(search)) : reciters;
  }, [reciters, search]);

  const filteredSurahs = useMemo(() =>
    surahSearch
      ? surahs.filter(s => s.name.includes(surahSearch) || String(s.number).includes(surahSearch))
      : surahs,
    [surahs, surahSearch]);

  useEffect(() => {
    const a = new window.Audio();
    audioRef.current = a;
    a.addEventListener('ended', () => {
      setIsPlaying(false);
      setCurrentTime(0);
      /* Auto-play next surah if enabled */
      if (autoPlayRef.current && playingSurahRef.current !== null && bestMoshafRef.current) {
        const next = playingSurahRef.current < 114 ? playingSurahRef.current + 1 : null;
        if (next) {
          const moshaf = bestMoshafRef.current;
          const availableSurahs = moshaf.surah_list?.split(',').map(Number) || [];
          if (availableSurahs.length === 0 || availableSurahs.includes(next)) {
            const key = makeKey(moshaf.server, next);
            const loadAndPlay = async () => {
              let src: string;
              const blob = await loadAudio(key).catch(() => null);
              if (blob) {
                const u = URL.createObjectURL(blob);
                blobUrls.current[key] = u;
                src = u;
              } else {
                src = `${moshaf.server}${String(next).padStart(3, '0')}.mp3`;
              }
              a.src = src;
              a.play().catch(() => {});
              playingSurahRef.current = next;
              setPlayingSurah(next);
              setCurrentTime(0);
              setDuration(0);
            };
            loadAndPlay();
          }
        }
      }
    });
    a.addEventListener('pause', () => setIsPlaying(false));
    a.addEventListener('play', () => setIsPlaying(true));
    a.addEventListener('timeupdate', () => setCurrentTime(a.currentTime));
    a.addEventListener('loadedmetadata', () => setDuration(a.duration));
    return () => a.pause();
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Pick best moshaf: prefer مرتل, then most surahs, fallback to first
  const bestMoshaf = useMemo(() => {
    if (!selectedReciter?.moshaf?.length) return null;
    const murattal = selectedReciter.moshaf.find((m: any) =>
      m.name.includes('مرتل') || m.name.toLowerCase().includes('murattal')
    );
    if (murattal) return murattal;
    return selectedReciter.moshaf.reduce((best: any, m: any) =>
      (m.surah_total || 0) > (best.surah_total || 0) ? m : best
    , selectedReciter.moshaf[0]);
  }, [selectedReciter]);

  const isDefaultReciter = (r: any) => r.name.includes('الحصري');

  /* Keep refs in sync */
  useEffect(() => { playingSurahRef.current = playingSurah; }, [playingSurah]);
  useEffect(() => { autoPlayRef.current = autoPlay; }, [autoPlay]);
  useEffect(() => { bestMoshafRef.current = bestMoshaf; }, [bestMoshaf]);

  const handlePlaySurah = async (surahNum: number) => {
    if (!bestMoshaf) return;
    const availableSurahs = bestMoshaf.surah_list?.split(',').map(Number) || [];
    if (availableSurahs.length > 0 && !availableSurahs.includes(surahNum)) return;
    if (playingSurah === surahNum) {
      isPlaying ? audioRef.current?.pause() : audioRef.current?.play();
      return;
    }
    const key = makeKey(bestMoshaf.server, surahNum);
    let src: string;
    /* Try offline blob first */
    const cached = blobUrls.current[key];
    if (cached) {
      src = cached;
    } else {
      const blob = await loadAudio(key).catch(() => null);
      if (blob) {
        const u = URL.createObjectURL(blob);
        blobUrls.current[key] = u;
        src = u;
      } else {
        src = `${bestMoshaf.server}${String(surahNum).padStart(3, '0')}.mp3`;
      }
    }
    if (audioRef.current) {
      audioRef.current.src = src;
      audioRef.current.play().catch(() => {});
      setPlayingSurah(surahNum);
      setCurrentTime(0);
      setDuration(0);
    }
  };

  const playingName = playingSurah ? SURAH_NAMES[playingSurah] : null;
  const progressPct = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div dir="rtl" className="min-h-screen pb-40" style={{ background: C.ivory, fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Page header with mosque background ──────────────────────────── */}
      <div
        className="relative px-5 pt-5 pb-8"
        style={{
          background: `linear-gradient(135deg, #B9D6E8 0%, #D9E8F2 60%, ${C.ivory} 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `url(/assets/bg_mosque_sunset.png)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-1">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: C.gold }}
            >
              <Headphones size={20} color="#fff" />
            </div>
            <div>
              <h1 className="font-bold text-xl" style={{ color: C.text }}>الصوتيات</h1>
              <p style={{ fontSize: 12, color: C.subtext }}>Quran Recitation</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 -mt-4">

        {/* ── Reciter selector ─────────────────────────────────────────── */}
        <div ref={dropdownRef} className="relative mb-4">
          <button
            onClick={() => setDropdownOpen(v => !v)}
            className="w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all"
            style={{
              background: C.card,
              boxShadow: `0 2px 14px ${C.shadow}`,
              border: `1.5px solid rgba(61,119,166,0.18)`,
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: `var(--ic-gold-18)` }}
              >
                <Music2 size={18} style={{ color: C.gold }} />
              </div>
              <div className="text-right">
                <p className="font-bold text-sm" style={{ color: C.text }}>
                  {selectedReciter ? selectedReciter.name : 'اختر قارئاً'}
                </p>
                {selectedReciter && (
                  <p style={{ fontSize: 10, color: C.subtext }}>{bestMoshaf?.name}</p>
                )}
              </div>
            </div>
            <ChevronDown
              size={18}
              style={{ color: C.subtext, transition: 'transform .2s', transform: dropdownOpen ? 'rotate(180deg)' : 'none' }}
            />
          </button>

          {dropdownOpen && (
            <div
              className="absolute top-full right-0 left-0 mt-2 rounded-2xl overflow-hidden z-50"
              style={{
                background: C.card,
                boxShadow: `0 8px 40px ${C.shadowLg}`,
                maxHeight: 340,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div className="px-3 pt-3 pb-2" style={{ borderBottom: `1px solid rgba(61,119,166,0.12)` }}>
                <div
                  className="flex items-center gap-2 rounded-xl px-3 py-2"
                  style={{ background: C.ivoryDark }}
                >
                  <Search size={14} style={{ color: C.subtext }} />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="ابحث عن قارئ..."
                    className="flex-1 bg-transparent outline-none text-sm text-right"
                    style={{ fontFamily: "'Cairo', sans-serif", color: C.text }}
                  />
                </div>
              </div>
              <div className="overflow-y-auto">
                {loadingReciters ? (
                  [...Array(5)].map((_, i) => (
                    <div key={i} className="h-14 mx-3 my-1.5 rounded-xl animate-pulse" style={{ background: C.ivoryDark }} />
                  ))
                ) : filteredReciters.map((r: any) => (
                  <button
                    key={r.id}
                    onClick={() => { setSelectedReciter(r); setDropdownOpen(false); setSearch(''); }}
                    className="w-full flex items-center gap-3 px-4 py-3 text-right transition-colors"
                    style={{
                      background: selectedReciter?.id === r.id ? `var(--ic-gold-10)` : '#fff',
                      borderRight: selectedReciter?.id === r.id ? `3px solid ${C.gold}` : '3px solid transparent',
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center shrink-0 font-bold font-serif"
                      style={{ background: `var(--ic-gold-18)`, color: C.gold, fontSize: 16 }}
                    >
                      {r.name.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-sm" style={{ color: C.text }}>{r.name}</p>
                        {isDefaultReciter(r) && (
                          <span
                            className="px-1.5 py-0.5 rounded-full font-bold"
                            style={{ fontSize: 9, background: `var(--ic-gold-20)`, color: C.gold }}
                          >
                            افتراضي
                          </span>
                        )}
                      </div>
                      <p style={{ fontSize: 10, color: C.subtext }}>
                        {r.moshaf?.find((m: any) => m.name.includes('مرتل'))?.name
                          || r.moshaf?.reduce((best: any, m: any) => (m.surah_total||0) > (best.surah_total||0) ? m : best, r.moshaf[0])?.name}
                      </p>
                    </div>
                    {selectedReciter?.id === r.id && (
                      <span className="text-xs font-bold" style={{ color: C.gold }}>✓</span>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Surah search ─────────────────────────────────────────────── */}
        <div
          className="flex items-center gap-2 px-4 py-3 rounded-2xl mb-4"
          style={{ background: C.card, boxShadow: `0 2px 10px ${C.shadow}` }}
        >
          <Search size={15} style={{ color: C.subtext }} />
          <input
            value={surahSearch}
            onChange={e => setSurahSearch(e.target.value)}
            placeholder="ابحث عن سورة..."
            className="flex-1 bg-transparent outline-none text-sm text-right"
            style={{ fontFamily: "'Cairo', sans-serif", color: C.text }}
          />
          {surahSearch && (
            <button onClick={() => setSurahSearch('')}><X size={14} style={{ color: C.subtext }} /></button>
          )}
        </div>

        {/* Loading indicator while auto-selecting default reciter */}
        {!selectedReciter && loadingReciters && (
          <div
            className="rounded-2xl p-4 mb-4 flex items-center gap-3"
            style={{ background: `var(--ic-gold-10)`, border: `1px solid var(--ic-gold-25)` }}
          >
            <Loader2 size={18} style={{ color: C.gold }} className="animate-spin shrink-0" />
            <p style={{ fontSize: 13, color: C.brownMid }}>جاري تحميل القارئ الافتراضي...</p>
          </div>
        )}

        {/* ── Horizontal surah list ─────────────────────────────────────── */}
        <div className="flex flex-col gap-3">
          {filteredSurahs.map(surah => {
            const color = CARD_PALETTES[(surah.number - 1) % CARD_PALETTES.length];
            const isActive = playingSurah === surah.number;
            const isThisPlaying = isActive && isPlaying;
            const dlPct = downloading[surah.number];
            const stored = isStored(surah.number);

            return (
              <button
                key={surah.number}
                onClick={() => handlePlaySurah(surah.number)}
                className="relative overflow-hidden flex flex-row items-center transition-all active:scale-[0.98]"
                style={{
                  background: color,
                  borderRadius: 20,
                  height: 80,
                  paddingLeft: 16,
                  paddingRight: 12,
                  border: isActive ? '2px solid rgba(255,255,255,0.55)' : '2px solid rgba(255,255,255,0.08)',
                  boxShadow: isActive
                    ? `0 6px 24px ${color}88`
                    : '0 3px 12px rgba(0,0,0,0.22)',
                }}
              >
                {/* ── Decorative repeating circle pattern ── */}
                <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ borderRadius: 18 }}>
                  {[...Array(6)].map((_, ci) => (
                    <div
                      key={ci}
                      style={{
                        position: 'absolute',
                        width: 72, height: 72,
                        borderRadius: '50%',
                        border: '14px solid rgba(255,255,255,0.07)',
                        top: ci < 3 ? -16 : 24,
                        left: ci % 3 === 0 ? -20 : ci % 3 === 1 ? 44 : 108,
                      }}
                    />
                  ))}
                </div>

                {/* ── LEFT: Play button with progress ring ── */}
                <div className="relative z-10 shrink-0 flex items-center justify-center" style={{ width: 52, height: 52 }}>
                  {/* Progress ring when active */}
                  {isActive && (
                    <svg
                      width="52" height="52"
                      style={{ position: 'absolute', top: 0, left: 0, transform: 'rotate(-90deg)' }}
                    >
                      <circle cx="26" cy="26" r="23" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="2.5" />
                      <circle
                        cx="26" cy="26" r="23"
                        fill="none"
                        stroke="rgba(255,255,255,0.85)"
                        strokeWidth="2.5"
                        strokeDasharray={`${2 * Math.PI * 23}`}
                        strokeDashoffset={`${2 * Math.PI * 23 * (1 - progressPct / 100)}`}
                        strokeLinecap="round"
                        style={{ transition: 'stroke-dashoffset 0.4s linear' }}
                      />
                    </svg>
                  )}
                  <div
                    className="flex items-center justify-center"
                    style={{
                      width: isActive ? 38 : 48,
                      height: isActive ? 38 : 48,
                      borderRadius: '50%',
                      background: isThisPlaying ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.18)',
                      border: '1.5px solid rgba(255,255,255,0.45)',
                    }}
                  >
                    {isThisPlaying
                      ? <Pause size={16} fill={color} color={color} />
                      : <Play size={15} fill="rgba(255,255,255,0.95)" color="rgba(255,255,255,0.95)" style={{ marginLeft: 2 }} />
                    }
                  </div>
                </div>

                {/* ── CENTER: Download button ── */}
                <div className="relative z-10 shrink-0 ml-3 mr-2">
                  {selectedReciter && bestMoshaf && (
                    dlPct !== undefined ? (
                      <div
                        className="flex items-center justify-center"
                        style={{
                          width: 40, height: 40, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.14)',
                          border: '1.5px solid rgba(255,255,255,0.35)',
                        }}
                      >
                        <Loader2 size={14} color="#fff" className="animate-spin" />
                      </div>
                    ) : stored ? (
                      <button
                        onClick={(e) => handleDeleteStored(e, surah.number)}
                        className="flex items-center justify-center transition-all active:scale-90"
                        style={{
                          width: 40, height: 40, borderRadius: '50%',
                          background: 'rgba(60,190,100,0.75)',
                          border: '1.5px solid rgba(255,255,255,0.4)',
                        }}
                        title="محفوظ · اضغط للحذف"
                      >
                        <WifiOff size={13} color="#fff" />
                      </button>
                    ) : (
                      <button
                        onClick={(e) => handleDownloadSurah(e, surah.number)}
                        className="flex items-center justify-center transition-all active:scale-90"
                        style={{
                          width: 40, height: 40, borderRadius: '50%',
                          background: 'rgba(255,255,255,0.14)',
                          border: '1.5px solid rgba(255,255,255,0.35)',
                        }}
                        title="تنزيل للاستخدام بدون إنترنت"
                      >
                        <Download size={14} color="rgba(255,255,255,0.9)" />
                      </button>
                    )
                  )}
                </div>

                {/* ── RIGHT: Surah info ── */}
                <div className="relative z-10 flex-1 flex flex-col items-end text-right pr-1">
                  <p
                    className="font-bold text-white leading-tight"
                    style={{ fontSize: 18, fontFamily: "'Amiri', serif", textShadow: '0 1px 4px rgba(0,0,0,0.3)' }}
                  >
                    {surah.name}
                  </p>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.72)', marginTop: 2 }}>
                    {toArabicNumerals(surah.verses)} آية · {SURAH_TYPE[surah.number]}
                  </p>

                  {/* Badges row */}
                  <div className="flex items-center gap-1.5 mt-1">
                    {stored && (
                      <span
                        className="px-2 py-0.5 rounded-full text-white font-bold"
                        style={{ fontSize: 10, background: 'rgba(60,190,100,0.75)' }}
                      >
                        تم الاستماع
                      </span>
                    )}
                    {dlPct !== undefined && (
                      <span
                        className="px-2 py-0.5 rounded-full text-white font-bold"
                        style={{ fontSize: 10, background: 'rgba(255,255,255,0.22)' }}
                      >
                        {toArabicNumerals(dlPct)}٪
                      </span>
                    )}
                  </div>
                </div>

                {/* ── FAR RIGHT: Surah number badge ── */}
                <div
                  className="relative z-10 shrink-0 flex items-center justify-center mr-2"
                  style={{
                    width: 30, height: 30,
                    borderRadius: '50%',
                    background: 'rgba(255,255,255,0.18)',
                    border: '1.5px solid rgba(255,255,255,0.35)',
                    fontSize: 11,
                    color: '#fff',
                    fontWeight: 700,
                  }}
                >
                  {toArabicNumerals(surah.number)}
                </div>

                {/* Download progress bar at bottom */}
                {dlPct !== undefined && (
                  <div
                    className="absolute bottom-0 left-0 right-0 h-1 overflow-hidden"
                    style={{ borderRadius: '0 0 18px 18px', background: 'rgba(255,255,255,0.15)' }}
                  >
                    <div
                      className="h-full transition-all duration-300"
                      style={{ width: `${dlPct}%`, background: 'rgba(80,220,120,0.9)' }}
                    />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Floating player bar ──────────────────────────────────────────── */}
      {playingSurah && (
        <div
          className="fixed bottom-20 left-4 right-4 md:bottom-6 md:left-auto md:right-6 md:w-96 rounded-2xl px-4 py-3 z-50 flex items-center gap-3"
          style={{
            background: C.card,
            boxShadow: `0 8px 40px ${C.shadowLg}`,
            border: `1.5px solid rgba(61,119,166,0.2)`,
          }}
        >
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-serif font-bold text-white"
            style={{
              background: CARD_PALETTES[(playingSurah - 1) % CARD_PALETTES.length],
              fontSize: 14,
            }}
          >
            {playingSurah}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="font-bold text-sm truncate" style={{ color: C.text }}>{playingName}</p>
              {playingSurah && isStored(playingSurah) && (
                <span className="shrink-0 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold"
                  style={{ background: 'rgba(60,190,100,0.12)', color: 'rgb(40,160,80)' }}>
                  <WifiOff size={8} /> أوفلاين
                </span>
              )}
            </div>
            <p style={{ fontSize: 10, color: C.subtext }} className="truncate">{selectedReciter?.name}</p>
            <div className="mt-1.5 h-1 rounded-full overflow-hidden" style={{ background: C.ivoryDark }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${progressPct}%`, background: C.gold }} />
            </div>
          </div>
          {/* Auto-play toggle */}
          <button
            onClick={() => setAutoPlay(v => !v)}
            className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all"
            title={autoPlay ? 'تشغيل تلقائي مفعّل' : 'تشغيل تلقائي معطّل'}
            style={{
              background: autoPlay ? `var(--ic-gold-18)` : C.ivoryDark,
              border: `1.5px solid ${autoPlay ? C.gold : 'transparent'}`,
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={autoPlay ? C.gold : C.subtext} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="17 1 21 5 17 9"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <polyline points="7 23 3 19 7 15"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
          </button>
          {/* Play / Pause */}
          <button
            onClick={() => handlePlaySurah(playingSurah)}
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ background: C.navBg }}
          >
            {isPlaying
              ? <Pause size={18} fill="#fff" color="#fff" />
              : <Play size={18} fill="#fff" color="#fff" className="ml-0.5" />}
          </button>
        </div>
      )}
    </div>
  );
}
