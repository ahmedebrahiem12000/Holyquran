import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  X, ChevronDown, Check, Play, Pause,
  SkipForward, SkipBack, GraduationCap, RotateCcw,
} from 'lucide-react';
import { EVERYAYAH_RECITERS, ayahUrl } from './ayah-action-menu';
import { toArabicNumerals } from '@/lib/hijri';

/* ── Surah data ───────────────────────────────────────────────────────── */
export const SURAH_AYAH_COUNTS: Record<number, number> = {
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

export const SURAH_NAMES_AR: Record<number, string> = {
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

/* ── Types ─────────────────────────────────────────────────────────────── */
export interface MemorizationConfig {
  reciterId: string;
  fromSurah: number;
  fromAyah: number;
  toSurah: number;
  toAyah: number;
  rangeRepeat: number;
  singleRepeat: number;
  pauseLength: number;
  testAfter: boolean;
}

/* ── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  gold:    'var(--ic-gold)',
  brown:   'var(--ic-nav-bg)',
  ivory:   'var(--ic-ivory)',
  beige:   'var(--ic-ivory-dark)',
  text:    'var(--ic-text)',
  sub:     'var(--ic-subtext)',
  cairo:   "'Cairo', sans-serif",
};

/* ── Build ordered ayah list from config ─────────────────────────────── */
function buildAyahList(cfg: MemorizationConfig) {
  const list: Array<{ surah: number; ayah: number }> = [];
  for (let s = cfg.fromSurah; s <= cfg.toSurah; s++) {
    const startA = s === cfg.fromSurah ? cfg.fromAyah : 1;
    const endA   = s === cfg.toSurah   ? cfg.toAyah   : (SURAH_AYAH_COUNTS[s] ?? 1);
    for (let a = startA; a <= endA; a++) list.push({ surah: s, ayah: a });
  }
  return list;
}

/* ── Helpers ─────────────────────────────────────────────────────────── */
const fmt = (n: number, singular: string, plural: string) =>
  `${toArabicNumerals(n)} ${n === 1 ? singular : plural}`;

/* ── Counter row ─────────────────────────────────────────────────────── */
function CounterRow({ label, value, min, max, onChange, zeroLabel }: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  zeroLabel?: string;
}) {
  const displayVal = value === 0 && zeroLabel
    ? zeroLabel
    : fmt(value, 'مرة', 'مرات');

  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-2xl"
      style={{ background: C.beige }}>
      <span style={{ fontSize: 14, fontFamily: C.cairo, color: C.text, fontWeight: 600 }}>
        {label}
      </span>
      <div className="flex items-center gap-3">
        <button
          onClick={() => onChange(Math.max(min, value - 1))}
          className="w-8 h-8 rounded-full flex items-center justify-center active:opacity-70"
          style={{ background: C.gold }}
        >
          <span style={{ color: '#fff', fontSize: 20, lineHeight: 1, fontWeight: 700, marginTop: -2 }}>−</span>
        </button>
        <span style={{ minWidth: 52, textAlign: 'center', fontSize: 13, fontFamily: C.cairo, color: C.text, fontWeight: 600 }}>
          {displayVal}
        </span>
        <button
          onClick={() => onChange(Math.min(max, value + 1))}
          className="w-8 h-8 rounded-full flex items-center justify-center active:opacity-70"
          style={{ background: C.gold }}
        >
          <span style={{ color: '#fff', fontSize: 20, lineHeight: 1, fontWeight: 700, marginTop: -2 }}>+</span>
        </button>
      </div>
    </div>
  );
}

/* ── Surah picker sheet ──────────────────────────────────────────────── */
function SurahPicker({ value, onChange, onClose }: {
  value: number;
  onChange: (v: number) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col" style={{ background: C.ivory, direction: 'rtl' }}>
      <div className="flex items-center px-4 py-3 border-b" style={{ borderColor: `var(--ic-gold-30)` }}>
        <button onClick={onClose} className="p-2 rounded-full" style={{ color: C.brown }}>
          <X size={20} />
        </button>
        <span style={{ flex: 1, textAlign: 'center', fontFamily: C.cairo, fontWeight: 700, fontSize: 16, color: C.brown }}>
          اختر السورة
        </span>
        <div style={{ width: 36 }} />
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {Array.from({ length: 114 }, (_, i) => i + 1).map(n => (
          <button
            key={n}
            onClick={() => { onChange(n); onClose(); }}
            className="w-full flex items-center justify-between px-5 py-3 active:opacity-70"
            style={{ background: n === value ? `var(--ic-gold-15)` : 'transparent' }}
          >
            <span style={{ fontSize: 13, fontFamily: C.cairo, color: n === value ? C.gold : C.text, fontWeight: n === value ? 700 : 400 }}>
              {SURAH_NAMES_AR[n]}
            </span>
            <div className="flex items-center gap-2">
              <span style={{ fontSize: 11, color: C.sub, fontFamily: C.cairo }}>
                {toArabicNumerals(n)}
              </span>
              {n === value && <Check size={14} style={{ color: C.gold }} />}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ── Reciter picker sheet ────────────────────────────────────────────── */
function ReciterPicker({ value, onChange, onClose }: {
  value: string;
  onChange: (v: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[60] flex flex-col" style={{ background: C.ivory, direction: 'rtl' }}>
      <div className="flex items-center px-4 py-3 border-b" style={{ borderColor: `var(--ic-gold-30)` }}>
        <button onClick={onClose} className="p-2 rounded-full" style={{ color: C.brown }}>
          <X size={20} />
        </button>
        <span style={{ flex: 1, textAlign: 'center', fontFamily: C.cairo, fontWeight: 700, fontSize: 16, color: C.brown }}>
          اختر القارئ
        </span>
        <div style={{ width: 36 }} />
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        {EVERYAYAH_RECITERS.map(r => (
          <button
            key={r.id}
            onClick={() => { onChange(r.id); onClose(); }}
            className="w-full flex items-center justify-between px-5 py-4 active:opacity-70"
            style={{ background: r.id === value ? `var(--ic-gold-15)` : 'transparent' }}
          >
            <span style={{ fontSize: 14, fontFamily: C.cairo, color: r.id === value ? C.gold : C.text, fontWeight: r.id === value ? 700 : 400 }}>
              {r.name}
            </span>
            {r.id === value && <Check size={14} style={{ color: C.gold }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   MEMORIZATION SETUP
   ══════════════════════════════════════════════════════════════════════ */
export function MemorizationSetup({ initialSurah, onClose, onStart }: {
  initialSurah: number;
  onClose: () => void;
  onStart: (cfg: MemorizationConfig) => void;
}) {
  const defAyahs = SURAH_AYAH_COUNTS[initialSurah] ?? 7;

  const [reciterId,    setReciterId]    = useState('Hani_Rifai_192kbps');
  const [fromSurah,    setFromSurah]    = useState(initialSurah);
  const [fromAyah,     setFromAyah]     = useState(1);
  const [toSurah,      setToSurah]      = useState(initialSurah);
  const [toAyah,       setToAyah]       = useState(defAyahs);
  const [rangeRepeat,  setRangeRepeat]  = useState(3);
  const [singleRepeat, setSingleRepeat] = useState(0);
  const [pauseLength,  setPauseLength]  = useState(0);
  const [testAfter,    setTestAfter]    = useState(false);

  const [showReciter,  setShowReciter]  = useState(false);
  const [showFromS,    setShowFromS]    = useState(false);
  const [showToS,      setShowToS]      = useState(false);

  const fromAyahCount = SURAH_AYAH_COUNTS[fromSurah] ?? 1;
  const toAyahCount   = SURAH_AYAH_COUNTS[toSurah]   ?? 1;

  const fromAyahOptions = Array.from({ length: fromAyahCount }, (_, i) => i + 1);
  const toAyahOptions   = Array.from({ length: toAyahCount },   (_, i) => i + 1);

  const reciterName = EVERYAYAH_RECITERS.find(r => r.id === reciterId)?.name ?? '';

  const handleStart = () => {
    onStart({
      reciterId, fromSurah, fromAyah, toSurah, toAyah,
      rangeRepeat, singleRepeat, pauseLength, testAfter,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto"
      style={{ background: C.ivory, direction: 'rtl' }}>

      {showReciter && <ReciterPicker value={reciterId} onChange={setReciterId} onClose={() => setShowReciter(false)} />}
      {showFromS   && <SurahPicker  value={fromSurah} onChange={v => { setFromSurah(v); setFromAyah(1); }} onClose={() => setShowFromS(false)} />}
      {showToS     && <SurahPicker  value={toSurah}   onChange={v => { setToSurah(v);   setToAyah(SURAH_AYAH_COUNTS[v] ?? 1); }} onClose={() => setShowToS(false)} />}

      {/* ── Header ── */}
      <div className="flex items-center px-4 py-3 shrink-0" style={{ background: C.brown }}>
        <button onClick={onClose} className="w-9 h-9 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.12)', color: '#F5EFE4' }}>
          <X size={18} />
        </button>
        <span style={{ flex: 1, textAlign: 'center', fontFamily: C.cairo, fontWeight: 700, fontSize: 18, color: '#F5EFE4' }}>
          التحفيظ
        </span>
        <div style={{ width: 36 }} />
      </div>

      <div className="flex-1 px-4 py-5 flex flex-col gap-5">

        {/* ── Reciter ── */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 px-1">
            <GraduationCap size={16} style={{ color: C.gold }} />
            <span style={{ fontSize: 14, fontFamily: C.cairo, fontWeight: 700, color: C.brown }}>
              اختر القارئ
            </span>
          </div>
          <button
            onClick={() => setShowReciter(true)}
            className="w-full flex items-center justify-between px-4 py-3 rounded-2xl active:opacity-70"
            style={{ background: C.beige, border: `1.5px solid var(--ic-gold-30)` }}
          >
            <span style={{ fontFamily: C.cairo, fontSize: 15, color: C.text, fontWeight: 600 }}>
              {reciterName}
            </span>
            <ChevronDown size={16} style={{ color: C.sub }} />
          </button>
        </div>

        {/* ── Range ── */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.gold} strokeWidth="2">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m13-3v3a2 2 0 0 0-2 2h-3"/>
            </svg>
            <span style={{ fontSize: 14, fontFamily: C.cairo, fontWeight: 700, color: C.brown }}>
              نطاق الآيات
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* From */}
            <div className="flex flex-col gap-2">
              <span style={{ textAlign: 'center', fontSize: 13, fontFamily: C.cairo, color: C.sub }}>من</span>
              <button onClick={() => setShowFromS(true)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl active:opacity-70"
                style={{ background: C.beige, border: `1px solid var(--ic-gold-25)` }}>
                <span style={{ fontFamily: C.cairo, fontSize: 13, color: C.text }}>{SURAH_NAMES_AR[fromSurah]}</span>
                <ChevronDown size={14} style={{ color: C.sub }} />
              </button>
              <select
                value={fromAyah}
                onChange={e => setFromAyah(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl appearance-none text-center"
                style={{
                  background: C.beige, border: `1px solid var(--ic-gold-25)`,
                  fontFamily: C.cairo, fontSize: 13, color: C.text,
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238A8178' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left 8px center',
                }}
              >
                {fromAyahOptions.map(n => (
                  <option key={n} value={n}>آية {n}</option>
                ))}
              </select>
            </div>

            {/* To */}
            <div className="flex flex-col gap-2">
              <span style={{ textAlign: 'center', fontSize: 13, fontFamily: C.cairo, color: C.sub }}>إلى</span>
              <button onClick={() => setShowToS(true)}
                className="flex items-center justify-between px-3 py-2.5 rounded-xl active:opacity-70"
                style={{ background: C.beige, border: `1px solid var(--ic-gold-25)` }}>
                <span style={{ fontFamily: C.cairo, fontSize: 13, color: C.text }}>{SURAH_NAMES_AR[toSurah]}</span>
                <ChevronDown size={14} style={{ color: C.sub }} />
              </button>
              <select
                value={toAyah}
                onChange={e => setToAyah(Number(e.target.value))}
                className="w-full px-3 py-2.5 rounded-xl appearance-none text-center"
                style={{
                  background: C.beige, border: `1px solid var(--ic-gold-25)`,
                  fontFamily: C.cairo, fontSize: 13, color: C.text,
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%238A8178' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'left 8px center',
                }}
              >
                {toAyahOptions.map(n => (
                  <option key={n} value={n}>آية {n}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* ── Repeat settings ── */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 px-1">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.gold} strokeWidth="2">
              <polyline points="17 1 21 5 17 9"/>
              <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
              <polyline points="7 23 3 19 7 15"/>
              <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
            </svg>
            <span style={{ fontSize: 14, fontFamily: C.cairo, fontWeight: 700, color: C.brown }}>
              التكرار
            </span>
          </div>

          <CounterRow
            label="تكرار نطاق الآيات"
            value={rangeRepeat}
            min={1} max={20}
            onChange={setRangeRepeat}
          />
          <CounterRow
            label="تكرار الآية الواحدة"
            value={singleRepeat}
            min={0} max={20}
            onChange={setSingleRepeat}
            zeroLabel="بدون"
          />
          <CounterRow
            label="طول السكتة (بقدر الآية)"
            value={pauseLength}
            min={0} max={10}
            onChange={setPauseLength}
            zeroLabel="بدون"
          />
        </div>

        {/* ── Test after session ── */}

      </div>

      {/* ── Start button ── */}
      <div className="px-4 pb-8 pt-2 shrink-0">
        <button
          onClick={handleStart}
          className="w-full py-4 rounded-2xl flex items-center justify-center gap-2 active:opacity-90 transition-opacity"
          style={{ background: C.gold, boxShadow: `0 6px 24px var(--ic-gold-55)` }}
        >
          <Play size={18} fill="#fff" style={{ color: '#fff' }} />
          <span style={{ fontFamily: C.cairo, fontWeight: 700, fontSize: 17, color: '#fff' }}>
            ابدأ جلسة التحفيظ
          </span>
        </button>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════
   MEMORIZATION SESSION PLAYER
   ══════════════════════════════════════════════════════════════════════ */
export function MemorizationPlayer({ config, onClose, onCurrentAyah }: {
  config: MemorizationConfig;
  onClose: () => void;
  onCurrentAyah?: (surahNum: number, ayahNum: number) => void;
}) {
  /* ── Compute ayah list ONCE (stable reference across renders) ─── */
  const ayahList = useMemo(
    () => buildAyahList(config),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [config.fromSurah, config.fromAyah, config.toSurah, config.toAyah],
  );
  const total = ayahList.length;

  /* ── Display state ───────────────────────────────────────────────── */
  const [ayahIdx,   setAyahIdx]   = useState(0);
  const [rangeRep,  setRangeRep]  = useState(1);
  const [ayahRep,   setAyahRep]   = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPausing, setIsPausing] = useState(false);
  const [pauseSec,  setPauseSec]  = useState(0);
  const [progress,  setProgress]  = useState(0);
  const [duration,  setDuration]  = useState(0);
  const [isDone,    setIsDone]    = useState(false);

  /* ── Mutable refs (no stale-closure risk in event handlers) ──────── */
  const audioRef     = useRef<HTMLAudioElement | null>(null);
  const pauseTimer   = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ayahIdxRef   = useRef(0);
  const rangeRepRef  = useRef(1);
  const ayahRepRef   = useRef(1);
  const durationRef  = useRef(0);
  const isPausingRef = useRef(false);
  const ayahListRef  = useRef(ayahList);
  const cfgRef       = useRef(config);
  const onAyahRef    = useRef(onCurrentAyah);

  /* Keep refs in sync with props/derived values */
  useEffect(() => { ayahListRef.current = ayahList; },      [ayahList]);
  useEffect(() => { cfgRef.current      = config; },        [config]);
  useEffect(() => { onAyahRef.current   = onCurrentAyah; }, [onCurrentAyah]);

  /* ── Stable imperative handles exposed to buttons ────────────────── */
  const loadAyahFnRef   = useRef<((idx: number) => void) | null>(null);
  const skipNextFnRef   = useRef<(() => void) | null>(null);
  const skipPrevFnRef   = useRef<(() => void) | null>(null);
  const handleRestartFnRef = useRef<(() => void) | null>(null);

  /* ── Single setup effect — runs exactly ONCE ─────────────────────── */
  useEffect(() => {
    const a = new Audio();
    audioRef.current = a;

    /* loadAyah — sets src and plays; also notifies parent */
    const loadAyah = (idx: number) => {
      const list = ayahListRef.current;
      const item = list[idx];
      if (!item) return;
      if (pauseTimer.current) { clearTimeout(pauseTimer.current); pauseTimer.current = null; }
      a.pause();
      ayahIdxRef.current = idx;
      ayahRepRef.current = 1;
      setAyahIdx(idx);
      setAyahRep(1);
      setProgress(0); setDuration(0);
      setIsLoading(true); setIsPlaying(false);
      setIsPausing(false); isPausingRef.current = false;
      onAyahRef.current?.(item.surah, item.ayah);
      a.src = ayahUrl(cfgRef.current.reciterId, item.surah, item.ayah);
      a.play().catch(() => { setIsLoading(false); });
    };

    /* advance — move to next ayah or next range repetition */
    const advance = () => {
      const nextIdx = ayahIdxRef.current + 1;
      const list    = ayahListRef.current;
      if (nextIdx < list.length) {
        loadAyah(nextIdx);
      } else {
        const nextRangeRep = rangeRepRef.current + 1;
        if (nextRangeRep <= cfgRef.current.rangeRepeat) {
          rangeRepRef.current = nextRangeRep;
          setRangeRep(nextRangeRep);
          loadAyah(0);
        } else {
          a.pause();
          setIsPlaying(false);
          setIsDone(true);
        }
      }
    };

    /* startPause — countdown between ayahs */
    const startPause = () => {
      const secs = Math.max(1, Math.round((durationRef.current || 5) * cfgRef.current.pauseLength));
      setIsPausing(true);
      isPausingRef.current = true;
      setPauseSec(secs);
      let remaining = secs;
      const tick = () => {
        remaining--;
        setPauseSec(remaining);
        if (remaining <= 0) {
          setIsPausing(false);
          isPausingRef.current = false;
          advance();
        } else {
          pauseTimer.current = setTimeout(tick, 1000);
        }
      };
      pauseTimer.current = setTimeout(tick, 1000);
    };

    /* Audio events */
    a.addEventListener('play',  () => { setIsPlaying(true);  setIsLoading(false); });
    a.addEventListener('pause', () => setIsPlaying(false));
    a.addEventListener('loadedmetadata', () => { setDuration(a.duration); durationRef.current = a.duration; });
    a.addEventListener('timeupdate', () => setProgress(a.currentTime));
    a.addEventListener('waiting', () => setIsLoading(true));
    a.addEventListener('canplay', () => setIsLoading(false));
    a.addEventListener('ended', () => {
      const c      = cfgRef.current;
      const curRep = ayahRepRef.current;
      const maxRep = c.singleRepeat === 0 ? 1 : c.singleRepeat + 1;
      if (curRep < maxRep) {
        ayahRepRef.current = curRep + 1;
        setAyahRep(curRep + 1);
        a.currentTime = 0;
        a.play().catch(() => {});
      } else {
        ayahRepRef.current = 1;
        setAyahRep(1);
        if (c.pauseLength > 0) startPause();
        else advance();
      }
    });

    /* Expose imperative handles */
    loadAyahFnRef.current = loadAyah;
    skipNextFnRef.current = () => {
      if (pauseTimer.current) { clearTimeout(pauseTimer.current); pauseTimer.current = null; }
      setIsPausing(false); isPausingRef.current = false;
      ayahRepRef.current = 1; setAyahRep(1);
      advance();
    };
    skipPrevFnRef.current = () => {
      if (pauseTimer.current) { clearTimeout(pauseTimer.current); pauseTimer.current = null; }
      setIsPausing(false); isPausingRef.current = false;
      const prev = Math.max(0, ayahIdxRef.current - 1);
      loadAyah(prev);
    };
    handleRestartFnRef.current = () => {
      rangeRepRef.current = 1; setRangeRep(1);
      setIsDone(false);
      loadAyah(0);
    };

    /* Autostart first ayah */
    loadAyah(0);

    return () => {
      a.pause(); a.src = '';
      if (pauseTimer.current) clearTimeout(pauseTimer.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Button handlers (read from stable refs) ─────────────────────── */
  const togglePlay = () => {
    const a = audioRef.current;
    if (!a || isPausingRef.current) return;
    isPlaying ? a.pause() : a.play().catch(() => {});
  };

  const currentAyah = ayahList[ayahIdx] ?? ayahList[0];
  const pct    = duration > 0 ? (progress / duration) * 100 : 0;
  const maxRep = config.singleRepeat === 0 ? 1 : config.singleRepeat + 1;

  /* ── Done screen — bottom sheet ─────────────────────────────────── */
  if (isDone) {
    return (
      <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col items-center gap-5 px-6 pt-6 pb-10 rounded-t-3xl"
        style={{ background: C.brown, direction: 'rtl', boxShadow: '0 -8px 40px rgba(0,0,0,0.5)' }}>
        {/* drag handle */}
        <div className="w-10 h-1 rounded-full mb-1" style={{ background: 'rgba(255,255,255,0.2)' }} />
        <div className="w-14 h-14 rounded-full flex items-center justify-center"
          style={{ background: `var(--ic-gold-30)` }}>
          <GraduationCap size={30} style={{ color: C.gold }} />
        </div>
        <p style={{ fontFamily: C.cairo, fontSize: 18, fontWeight: 700, color: '#F5EFE4' }}>
          انتهت جلسة التحفيظ
        </p>
        <p style={{ fontFamily: C.cairo, fontSize: 13, color: 'rgba(245,239,228,0.55)', textAlign: 'center', lineHeight: 1.8 }}>
          أكملت {toArabicNumerals(config.rangeRepeat)} {config.rangeRepeat === 1 ? 'مرة' : 'مرات'} على {toArabicNumerals(total)} آية
        </p>
        <div className="flex gap-3 w-full">
          <button onClick={() => handleRestartFnRef.current?.()}
            className="flex-1 py-3 rounded-2xl flex items-center justify-center gap-2 active:opacity-70"
            style={{ background: C.gold }}>
            <RotateCcw size={15} style={{ color: '#fff' }} />
            <span style={{ fontFamily: C.cairo, fontWeight: 700, color: '#fff', fontSize: 14 }}>إعادة</span>
          </button>
          <button onClick={onClose} className="flex-1 py-3 rounded-2xl active:opacity-70"
            style={{ background: 'rgba(255,255,255,0.12)' }}>
            <span style={{ fontFamily: C.cairo, fontWeight: 700, color: '#F5EFE4', fontSize: 14 }}>إغلاق</span>
          </button>
        </div>
      </div>
    );
  }

  /* ── Player — compact mini bar ──────────────────────────────────── */
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col"
      style={{ background: C.brown, direction: 'rtl', boxShadow: '0 -4px 24px rgba(0,0,0,0.5)' }}>

      {/* progress line — full width, 2px */}
      <div className="w-full" style={{ height: 2, background: 'rgba(255,255,255,0.1)' }}>
        <div style={{ height: 2, width: `${pct}%`, background: C.gold }} />
      </div>

      {/* single row */}
      <div className="flex items-center gap-2 px-3" style={{ height: 56, paddingBottom: 'env(safe-area-inset-bottom)' }}>

        {/* close */}
        <button onClick={onClose}
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 active:opacity-60"
          style={{ background: 'rgba(255,255,255,0.1)', color: '#F5EFE4' }}>
          <X size={14} />
        </button>

        {/* info */}
        <div className="flex-1 flex flex-col justify-center min-w-0">
          <span style={{ fontFamily: C.cairo, fontSize: 13, fontWeight: 700, color: C.gold, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {SURAH_NAMES_AR[currentAyah.surah]} — الآية {toArabicNumerals(currentAyah.ayah)}
          </span>
          <div className="flex items-center gap-1.5">
            <span style={{ fontFamily: C.cairo, fontSize: 10, color: 'rgba(245,239,228,0.4)' }}>
              {toArabicNumerals(rangeRep)}/{toArabicNumerals(config.rangeRepeat)}
            </span>
            <span style={{ color: 'rgba(245,239,228,0.2)', fontSize: 9 }}>·</span>
            <span style={{ fontFamily: C.cairo, fontSize: 10, color: 'rgba(245,239,228,0.4)' }}>
              {toArabicNumerals(ayahIdx + 1)}/{toArabicNumerals(total)}
            </span>
            {maxRep > 1 && (
              <div className="flex gap-0.5 mr-1">
                {Array.from({ length: maxRep }, (_, i) => (
                  <div key={i} className="w-1 h-1 rounded-full"
                    style={{ background: i < ayahRep ? C.gold : 'rgba(255,255,255,0.2)' }} />
                ))}
              </div>
            )}
            {isPausing && (
              <span style={{ fontFamily: C.cairo, fontSize: 10, color: C.gold }}>
                · سكتة {toArabicNumerals(pauseSec)}
              </span>
            )}
          </div>
        </div>

        {/* controls */}
        <button onClick={() => skipPrevFnRef.current?.()}
          className="w-8 h-8 flex items-center justify-center shrink-0 active:opacity-60"
          style={{ color: ayahIdx === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(245,239,228,0.75)' }}>
          <SkipBack size={20} />
        </button>

        <button onClick={togglePlay}
          className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          style={{ background: C.gold, boxShadow: `0 2px 12px var(--ic-gold-55)` }}>
          {isLoading
            ? <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin"/>
            : isPlaying
              ? <Pause size={18} fill="#fff" style={{ color: '#fff' }} />
              : <Play  size={18} fill="#fff" style={{ color: '#fff' }} />
          }
        </button>

        <button onClick={() => skipNextFnRef.current?.()}
          className="w-8 h-8 flex items-center justify-center shrink-0 active:opacity-60"
          style={{ color: 'rgba(245,239,228,0.75)' }}>
          <SkipForward size={20} />
        </button>
      </div>
    </div>
  );
}
