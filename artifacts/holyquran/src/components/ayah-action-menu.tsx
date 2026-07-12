import React, {
  useState, useEffect, useRef, useCallback,
} from 'react';
import {
  BookOpen, Globe, Play, Bookmark, Share2,
  X, ChevronDown, Check, ChevronLeft,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { toArabicNumerals } from '@/lib/hijri';

/* ── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  gold:      'var(--ic-gold)',
  goldLight: 'var(--ic-gold-light)',
  brownDark: 'var(--ic-brown-dark)',
  brownMid:  'var(--ic-brown-mid)',
  navBg:     'var(--ic-nav-bg)',
  ivory:     'var(--ic-ivory)',
  text:      'var(--ic-text)',
  subtext:   'var(--ic-subtext)',
  shadow:    'var(--ic-shadow-lg)',
  card:      'var(--ic-card)',
};

/* ── Reciters with per-ayah everyayah.com support ──────────────────────── */
export const EVERYAYAH_RECITERS = [
  { id: 'Alafasy_128kbps',              name: 'مشاري العفاسي' },
  { id: 'Abdul_Basit_Murattal_64kbps',  name: 'عبد الباسط (مرتل)' },
  { id: 'Abdul_Basit_Mujawwad_128kbps', name: 'عبد الباسط (مجود)' },
  { id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبدالرحمن السديس' },
  { id: 'Abu_Bakr_Ash-Shaatree_128kbps', name: 'أبو بكر الشاطري' },
  { id: 'Hani_Rifai_192kbps',           name: 'هاني الرفاعي' },
  { id: 'Husary_64kbps',                name: 'محمود الحصري' },
  { id: 'Husary_Muallim_128kbps',       name: 'الحصري (معلم)' },
  { id: 'Minshawy_Murattal_128kbps',    name: 'المنشاوي (مرتل)' },
  { id: 'Minshawy_Mujawwad_192kbps',    name: 'المنشاوي (مجود)' },
  { id: 'Mohammad_al_Tablaway_128kbps', name: 'محمد الطبلاوي' },
  { id: 'Saood_ash-Shuraym_128kbps',    name: 'سعود الشريم' },
];

export function ayahUrl(reciterId: string, surah: number, ayah: number) {
  const s = String(surah).padStart(3, '0');
  const a = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/${reciterId}/${s}${a}.mp3`;
}

/* ── Local Tafsir loader ─────────────────────────────────────────────────── */
const tafsirLocalCache: Record<string, Record<string, string>> = {};
async function fetchLocalTafsir(surahNum: number, edition: string): Promise<Record<string, string>> {
  const key = `${surahNum}-${edition}`;
  if (tafsirLocalCache[key]) return tafsirLocalCache[key];
  try {
    const res  = await fetch(`/quran/tafsir/${edition}/s${surahNum}.json`);
    const data: Record<string, string> = await res.json();
    tafsirLocalCache[key] = data;
    return data;
  } catch {
    return {};
  }
}

/* ── Shared types ───────────────────────────────────────────────────────── */
export interface ArabicAyah {
  numberInSurah: number;
  text: string;
  page: number;
  juz?: number;
}
export interface EnglishAyah {
  numberInSurah: number;
  text: string;
}

interface Props {
  surahNum: number;
  surahName: string;
  currentPage: number;
  arabicAyahs: ArabicAyah[];
  englishAyahs: EnglishAyah[];
  onClose: () => void;
  onPlayAyah: (ayahNum: number) => void;
  initialAyah?: number | null;
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN COMPONENT — Phase 1: ayah chip picker → Phase 2: action popup
   ══════════════════════════════════════════════════════════════════════════ */
export default function AyahActionMenu({
  surahNum, surahName, currentPage,
  arabicAyahs, englishAyahs, onClose, onPlayAyah,
  initialAyah,
}: Props) {
  const { toggleBookmark, bookmarks } = useAppStore();

  const pageAyahs   = arabicAyahs.filter(a => a.page === currentPage);
  const pageEnglish = englishAyahs.filter(e =>
    pageAyahs.some(a => a.numberInSurah === e.numberInSurah)
  );

  const [selectedNum, setSelectedNum] = useState<number | null>(initialAyah ?? null);
  const selectedAyah    = pageAyahs.find(a => a.numberInSurah === selectedNum);
  const selectedEnglish = pageEnglish.find(e => e.numberInSurah === selectedNum);

  type Sheet = 'tafsir' | 'translation' | null;
  const [activeSheet, setActiveSheet] = useState<Sheet>(null);
  const [bookmarkDone, setBookmarkDone] = useState(false);

  const isBookmarked = selectedAyah
    ? bookmarks.some(b => b.surahNumber === surahNum && b.ayahNumber === selectedAyah.numberInSurah)
    : false;

  const handleBookmark = () => {
    if (!selectedAyah) return;
    toggleBookmark(surahNum, selectedAyah.numberInSurah);
    setBookmarkDone(true);
    setTimeout(() => setBookmarkDone(false), 1500);
  };

  const shareAsText = async () => {
    if (!selectedAyah) return;
    const body = `${surahName} · آية ${selectedAyah.numberInSurah}\n\n${selectedAyah.text}${
      selectedEnglish ? '\n\n' + selectedEnglish.text : ''
    }`;
    if (navigator.share) {
      try { await navigator.share({ title: `القرآن الكريم — ${surahName}`, text: body }); } catch {}
    } else {
      await navigator.clipboard.writeText(body).catch(() => {});
      alert('تم نسخ النص إلى الحافظة');
    }
    onClose();
  };

  /* ── Phase 1: Ayah list picker ──────────────────────────────────────── */
  if (!selectedNum) {
    return (
      <>
        {/* Backdrop */}
        <div
          className="fixed inset-0 z-40"
          style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(3px)' }}
          onClick={onClose}
        />
        {/* Bottom sheet */}
        <div
          className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl flex flex-col"
          style={{
            background: C.ivory,
            boxShadow: `0 -4px 32px ${C.shadow}`,
            maxHeight: '78dvh',
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Handle */}
          <div className="flex-shrink-0 flex justify-center pt-3 pb-1">
            <div className="w-10 h-1 rounded-full" style={{ background: `var(--ic-gold-50)` }} />
          </div>
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between px-5 py-3 border-b"
            style={{ borderColor: `var(--ic-gold-18)` }}>
            <button
              onClick={onClose}
              className="w-9 h-9 flex items-center justify-center rounded-xl"
              style={{ background: `var(--ic-gold-15)`, color: C.subtext }}
            >
              <X size={16} />
            </button>
            <div className="text-center">
              <p className="font-bold text-sm" style={{ color: C.text, fontFamily: "'Cairo', sans-serif" }}>
                اضغط على الآية
              </p>
              <p className="text-xs" style={{ color: C.subtext }}>{surahName} · ص{toArabicNumerals(currentPage)}</p>
            </div>
            <div className="w-9" />
          </div>

          {/* Ayah list */}
          {pageAyahs.length === 0 ? (
            <div className="flex justify-center items-center py-10">
              <div className="w-7 h-7 rounded-full border-4 animate-spin"
                style={{ borderColor: `var(--ic-gold-30)`, borderTopColor: C.gold }} />
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto px-3 py-2 pb-6 space-y-2 min-h-0">
              {pageAyahs.map(a => (
                <button
                  key={a.numberInSurah}
                  onClick={() => setSelectedNum(a.numberInSurah)}
                  className="w-full flex items-start gap-3 px-4 py-3 rounded-2xl text-right transition-all active:scale-[0.98]"
                  style={{
                    background: C.card,
                    boxShadow: `0 1px 6px rgba(28,58,86,0.08)`,
                    border: `1.5px solid transparent`,
                  }}
                  onMouseEnter={e => (e.currentTarget.style.borderColor = `var(--ic-gold-40)`)}
                  onMouseLeave={e => (e.currentTarget.style.borderColor = 'transparent')}
                >
                  {/* Ayah number badge */}
                  <div
                    className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm mt-0.5"
                    style={{ background: C.navBg, color: '#fff', fontFamily: "'Amiri', serif" }}
                  >
                    {toArabicNumerals(a.numberInSurah)}
                  </div>
                  {/* Ayah text */}
                  <p
                    dir="rtl"
                    className="flex-1 leading-loose text-right"
                    style={{
                      fontSize: 16,
                      fontFamily: "'Amiri', serif",
                      color: C.text,
                      lineHeight: 2,
                    }}
                  >
                    {a.text}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </>
    );
  }

  /* ── Phase 2: Action popup for selected ayah ─────────────────────────── */
  const actions = [
    { icon: BookOpen, label: 'التفسير',   action: () => setActiveSheet('tafsir') },
    { icon: Globe,    label: 'الترجمة',   action: () => setActiveSheet('translation') },
    {
      icon: Play,
      label: 'استماع',
      action: () => { onPlayAyah(selectedAyah!.numberInSurah); onClose(); },
      highlight: true,
    },
    {
      icon: Bookmark,
      label: bookmarkDone
        ? (isBookmarked ? 'أُزيلت ✓' : 'أُضيفت ✓')
        : (isBookmarked ? 'إزالة الإشارة' : 'مرجعية'),
      action: handleBookmark,
    },
    { icon: Share2,   label: 'مشاركة',   action: shareAsText },
  ];

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
        onClick={() => { if (!activeSheet) onClose(); else setActiveSheet(null); }}
      />

      {/* ── Compact popup (no sheet open) ─────────────────────────────── */}
      {!activeSheet && (
        <div
          className="fixed z-50 rounded-3xl overflow-hidden"
          style={{
            left: '50%', top: '50%',
            transform: 'translate(-50%, -50%)',
            width: 300,
            background: C.card,
            boxShadow: `0 10px 48px ${C.shadow}`,
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Selected ayah header */}
          <div
            className="px-4 pt-4 pb-3"
            style={{ background: C.navBg, borderBottom: `1px solid var(--ic-gold-30)` }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                style={{ background: C.gold, color: '#fff', fontFamily: "'Amiri', serif" }}
              >
                {toArabicNumerals(selectedAyah!.numberInSurah)}
              </div>
              <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.7)', fontFamily: "'Cairo', sans-serif" }}>
                {surahName} · آية {toArabicNumerals(selectedAyah!.numberInSurah)}
              </span>
              {/* Back to chip picker */}
              <button
                onClick={() => setSelectedNum(null)}
                className="mr-auto w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
              >
                <ChevronLeft size={14} />
              </button>
            </div>
            <p
              dir="rtl"
              className="leading-loose line-clamp-3 text-right"
              style={{
                fontSize: 17,
                fontFamily: "'Amiri', serif",
                lineHeight: 2.0,
                color: '#fff',
              }}
            >
              {selectedAyah!.text}
            </p>
          </div>

          {/* Action buttons */}
          {actions.map((item, idx) => {
            const Icon = item.icon;
            const isLast = idx === actions.length - 1;
            return (
              <button
                key={idx}
                onClick={item.action}
                className="w-full flex items-center gap-4 px-5 py-3.5 transition-all active:scale-[0.98]"
                style={{
                  borderBottom: isLast ? 'none' : `1px solid rgba(61,119,166,0.10)`,
                  background: 'transparent',
                  textAlign: 'right',
                }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
                  style={{ background: (item as any).highlight ? `var(--ic-gold-22)` : `var(--ic-gold-12)` }}
                >
                  <Icon
                    size={18}
                    style={{ color: (item as any).highlight ? C.gold : C.brownMid }}
                    fill={(item as any).highlight ? C.gold : 'none'}
                  />
                </div>
                <span
                  className="flex-1 font-semibold"
                  style={{
                    fontSize: 15,
                    color: (item as any).highlight ? C.gold : C.text,
                    fontFamily: "'Cairo', sans-serif",
                    fontWeight: (item as any).highlight ? 700 : 600,
                  }}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* ── Sheets ────────────────────────────────────────────────────── */}
      {activeSheet === 'tafsir' && (
        <TafsirSheet
          surahNum={surahNum}
          surahName={surahName}
          pageAyahs={selectedAyah ? [selectedAyah] : pageAyahs}
          onClose={onClose}
          onBack={() => setActiveSheet(null)}
        />
      )}
      {activeSheet === 'translation' && (
        <TranslationSheet
          surahName={surahName}
          pageAyahs={selectedAyah ? [selectedAyah] : pageAyahs}
          pageEnglish={selectedEnglish ? [selectedEnglish] : pageEnglish}
          onClose={onClose}
          onBack={() => setActiveSheet(null)}
        />
      )}

    </>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SHEET WRAPPER
   ══════════════════════════════════════════════════════════════════════════ */
function Sheet({
  title, onClose, onBack, children,
}: {
  title: string; onClose: () => void; onBack: () => void; children: React.ReactNode;
}) {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-50 rounded-t-3xl flex flex-col"
      style={{
        background: C.ivory,
        boxShadow: `0 -4px 32px ${C.shadow}`,
        maxHeight: '85dvh',
      }}
      onClick={e => e.stopPropagation()}
    >
      <div className="flex-shrink-0 flex justify-center pt-3 pb-1">
        <div className="w-10 h-1 rounded-full" style={{ background: `var(--ic-gold-50)` }} />
      </div>
      <div className="flex-shrink-0 flex items-center justify-between px-5 pb-3">
        <button
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-xl"
          style={{ background: `var(--ic-gold-15)`, color: C.gold }}
        >
          <ChevronDown size={18} />
        </button>
        <h2 className="font-bold text-base" style={{ color: C.text, fontFamily: "'Cairo', sans-serif" }}>
          {title}
        </h2>
        <button
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-xl"
          style={{ background: `var(--ic-gold-15)`, color: C.subtext }}
        >
          <X size={16} />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-4 pb-6 min-h-0">
        {children}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   TAFSIR SHEET
   ══════════════════════════════════════════════════════════════════════════ */
const TAFSIR_EDITIONS = [
  { id: 'jalalayn',   name: 'الجلالين' },
  { id: 'ibn-kathir', name: 'ابن كثير' },
];

function TafsirSheet({
  surahNum, surahName, pageAyahs, onClose, onBack,
}: {
  surahNum: number; surahName: string; pageAyahs: ArabicAyah[];
  onClose: () => void; onBack: () => void;
}) {
  const [edition, setEdition] = useState(TAFSIR_EDITIONS[0]);
  const [tafsirMap, setTafsirMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchLocalTafsir(surahNum, edition.id)
      .then(data => { setTafsirMap(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [surahNum, edition]);

  return (
    <Sheet title="التفسير" onClose={onClose} onBack={onBack}>
      <div className="flex gap-2 mb-4 flex-wrap">
        {TAFSIR_EDITIONS.map(ed => (
          <button
            key={ed.id}
            onClick={() => setEdition(ed)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all"
            style={{
              background: edition.id === ed.id ? C.navBg : `var(--ic-gold-15)`,
              color: edition.id === ed.id ? '#fff' : C.gold,
            }}
          >
            {ed.name}
          </button>
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-16">
          <div className="w-8 h-8 rounded-full border-4 animate-spin"
            style={{ borderColor: `var(--ic-gold-33)`, borderTopColor: C.gold }} />
        </div>
      )}

      {!loading && (
        <div className="space-y-4" dir="rtl">
          {pageAyahs.map(ayah => {
            const text = tafsirMap[String(ayah.numberInSurah)] ?? '';
            return (
              <div key={ayah.numberInSurah} className="rounded-2xl p-4"
                style={{ background: C.card, boxShadow: `0 1px 8px rgba(28,58,86,0.08)` }}>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: C.navBg, color: '#fff', fontFamily: "'Amiri', serif" }}>
                    {toArabicNumerals(ayah.numberInSurah)}
                  </div>
                  <span className="text-xs font-semibold" style={{ color: C.subtext }}>
                    {surahName} · آية {toArabicNumerals(ayah.numberInSurah)}
                  </span>
                </div>
                {text ? (
                  <p className="leading-relaxed whitespace-pre-line"
                    style={{ fontSize: 14, color: C.text, fontFamily: "'Cairo', sans-serif", lineHeight: 1.9 }}>
                    {text}
                  </p>
                ) : (
                  <p style={{ fontSize: 13, color: C.subtext }}>لا يوجد تفسير لهذه الآية</p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Sheet>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   TRANSLATION SHEET
   ══════════════════════════════════════════════════════════════════════════ */
function TranslationSheet({
  surahName, pageAyahs, pageEnglish, onClose, onBack,
}: {
  surahName: string;
  pageAyahs: ArabicAyah[];
  pageEnglish: EnglishAyah[];
  onClose: () => void;
  onBack: () => void;
}) {
  return (
    <Sheet title="الترجمة" onClose={onClose} onBack={onBack}>
      {pageAyahs.length === 0 && (
        <div className="text-center py-12" style={{ color: C.subtext }}>
          <p className="text-sm">لا توجد آيات لهذه الصفحة</p>
        </div>
      )}
      <div className="space-y-4" dir="rtl">
        {pageAyahs.map(ayah => {
          const eng = pageEnglish.find(e => e.numberInSurah === ayah.numberInSurah);
          return (
            <div key={ayah.numberInSurah} className="rounded-2xl overflow-hidden"
              style={{ boxShadow: `0 1px 8px rgba(28,58,86,0.08)` }}>
              <div className="px-4 pt-4 pb-3" style={{ background: C.card }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0"
                    style={{ background: C.navBg, color: '#fff', fontFamily: "'Amiri', serif", fontSize: 11 }}>
                    {toArabicNumerals(ayah.numberInSurah)}
                  </div>
                  <span className="text-xs" style={{ color: C.subtext }}>
                    {surahName} · آية {toArabicNumerals(ayah.numberInSurah)}
                  </span>
                </div>
                <p className="leading-relaxed"
                  style={{ fontSize: 17, color: C.text, fontFamily: "'Amiri', serif", lineHeight: 2 }}>
                  {ayah.text}
                </p>
              </div>
              {eng && (
                <div className="px-4 py-3"
                  style={{ background: `var(--ic-gold-08)`, borderTop: `1px solid var(--ic-gold-20)` }}>
                  <p className="leading-relaxed"
                    style={{ fontSize: 13, color: C.brownMid || C.brownDark, fontFamily: 'Georgia, serif', direction: 'ltr', textAlign: 'left', lineHeight: 1.8 }}>
                    {eng.text}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </Sheet>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   AYAH MINI PLAYER — Floating player for per-ayah audio
   ══════════════════════════════════════════════════════════════════════════ */
export interface PlayingAyah {
  surahNum: number;
  surahName: string;
  ayahNum: number;
  totalAyahs: number;
  reciterId: string;
}

const SPEEDS = [0.75, 1.0, 1.25, 1.5];
const REPEAT_OPTIONS = [1, 2, 3, 5, 0]; // 0 = infinite

export function AyahMiniPlayer({
  playing: info,
  onClose,
  onChangeAyah,
}: {
  playing: PlayingAyah;
  onClose: () => void;
  onChangeAyah: (ayahNum: number) => void;
}) {
  const [isPlaying, setIsPlaying]   = useState(false);
  const [isLoading, setIsLoading]   = useState(true);
  const [progress, setProgress]     = useState(0);
  const [duration, setDuration]     = useState(0);
  const [reciterId, setReciterId]   = useState(info.reciterId);
  const [showPicker, setShowPicker] = useState(false);
  const [speedIdx, setSpeedIdx]     = useState(1);
  const [repeatCount, setRepeatCount] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);
  const audioRef       = useRef<HTMLAudioElement | null>(null);
  const repeatCountRef = useRef(1);
  const repeatLeftRef  = useRef(1);

  const currentSpeed = SPEEDS[speedIdx];
  const reciterName  = EVERYAYAH_RECITERS.find(r => r.id === reciterId)?.name ?? '';

  /* ── Audio element (created once) ─────────────────────────────────── */
  useEffect(() => {
    const a = new Audio();
    audioRef.current = a;
    a.addEventListener('play',  () => { setIsPlaying(true);  setIsLoading(false); });
    a.addEventListener('pause', () => setIsPlaying(false));
    a.addEventListener('ended', () => {
      const count = repeatCountRef.current;
      if (count === 0) {
        a.currentTime = 0; a.play().catch(() => {});
        return;
      }
      repeatLeftRef.current -= 1;
      if (repeatLeftRef.current > 0) {
        a.currentTime = 0; a.play().catch(() => {});
      } else {
        repeatLeftRef.current = count;
        setIsPlaying(false); setProgress(0);
        if (info.ayahNum < info.totalAyahs) onChangeAyah(info.ayahNum + 1);
      }
    });
    a.addEventListener('loadedmetadata', () => setDuration(a.duration));
    a.addEventListener('timeupdate',     () => setProgress(a.currentTime));
    a.addEventListener('waiting',        () => setIsLoading(true));
    a.addEventListener('canplay',        () => setIsLoading(false));
    return () => { a.pause(); a.src = ''; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Load + autoplay when ayah / reciter changes ──────────────────── */
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;
    a.pause();
    setIsPlaying(false); setIsLoading(true); setProgress(0); setDuration(0);
    repeatLeftRef.current = repeatCountRef.current === 0 ? 999 : repeatCountRef.current;
    a.src = ayahUrl(reciterId, info.surahNum, info.ayahNum);
    a.play().catch(() => setIsLoading(false));
  }, [info.surahNum, info.ayahNum, reciterId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Playback speed ────────────────────────────────────────────────── */
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = currentSpeed;
  }, [currentSpeed]);

  const togglePlay = () => {
    const a = audioRef.current;
    if (!a) return;
    isPlaying ? a.pause() : a.play().catch(() => {});
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const t = Number(e.target.value);
    if (audioRef.current) audioRef.current.currentTime = t;
    setProgress(t);
  };

  const cycleRepeat = () => {
    setRepeatCount(prev => {
      const next = REPEAT_OPTIONS[(REPEAT_OPTIONS.indexOf(prev) + 1) % REPEAT_OPTIONS.length];
      repeatCountRef.current = next;
      repeatLeftRef.current  = next === 0 ? 999 : next;
      return next;
    });
  };

  const fmtTime = (s: number) =>
    !s || isNaN(s) ? '0:00' : `${Math.floor(s / 60)}:${Math.floor(s % 60).toString().padStart(2, '0')}`;

  const pct = duration ? (progress / duration) * 100 : 0;

  /* ── Minimised pill ─────────────────────────────────────────────────── */
  if (isMinimized) {
    return (
      <div
        className="fixed z-30 flex items-center gap-2 px-3 py-2.5 rounded-2xl shadow-xl"
        style={{ bottom: 68, right: 16, background: '#1C3A56', direction: 'rtl', maxWidth: 230 }}
      >
        <button
          onClick={togglePlay}
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
          style={{ background: '#3D77A6' }}
        >
          {isLoading
            ? <div className="w-3 h-3 border border-white/40 border-t-white rounded-full animate-spin"/>
            : isPlaying
              ? <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="10" height="10" viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          }
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold truncate" style={{ color: '#5E97C4', fontFamily: "'Cairo', sans-serif" }}>
            {info.surahName} · آية {toArabicNumerals(info.ayahNum)}
          </p>
          <p className="text-[10px] truncate" style={{ color: 'rgba(255,255,255,0.5)', fontFamily: "'Cairo', sans-serif" }}>
            {reciterName}
          </p>
        </div>
        <button
          onClick={() => setIsMinimized(false)}
          className="w-7 h-7 rounded-full flex items-center justify-center shrink-0"
          style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="18 15 12 9 6 15"/>
          </svg>
        </button>
      </div>
    );
  }

  /* ── Full player ─────────────────────────────────────────────────────── */
  return (
    <div
      className="fixed inset-x-0 z-30"
      style={{ bottom: 56, background: '#F7FAFC', boxShadow: '0 -2px 24px rgba(0,0,0,0.15)', direction: 'rtl' }}
    >
      {/* ── Reciter picker dropdown ──────────────────────────────────── */}
      {showPicker && (
        <div className="max-h-52 overflow-y-auto px-2 py-1"
          style={{ borderBottom: '1px solid rgba(61,119,166,0.15)' }}>
          {EVERYAYAH_RECITERS.map(r => (
            <button
              key={r.id}
              onClick={() => { setReciterId(r.id); setShowPicker(false); }}
              className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all active:opacity-70"
              style={{ background: r.id === reciterId ? '#3D77A612' : 'transparent' }}
            >
              <span style={{
                fontSize: 13, fontFamily: "'Cairo', sans-serif",
                color: r.id === reciterId ? '#3D77A6' : '#16283A',
                fontWeight: r.id === reciterId ? 700 : 400,
              }}>
                {r.name}
              </span>
              {r.id === reciterId && <Check size={14} style={{ color: '#3D77A6' }} />}
            </button>
          ))}
        </div>
      )}

      {/* ── Top info row ─────────────────────────────────────────────── */}
      <div className="flex items-center gap-1 px-3 pt-2.5 pb-1">

        {/* Close */}
        <button
          onClick={() => { audioRef.current?.pause(); onClose(); }}
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
          style={{ background: 'rgba(30,50,68,0.08)', color: '#1C3A56' }}
        >
          <X size={14} />
        </button>

        {/* Repeat count (clock icon with badge) */}
        <button
          onClick={cycleRepeat}
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 relative active:opacity-70"
          style={{
            background: repeatCount !== 1 ? '#3D77A618' : 'rgba(30,50,68,0.08)',
            color:      repeatCount !== 1 ? '#3D77A6'   : '#6B8299',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          {repeatCount !== 1 && (
            <span style={{
              position: 'absolute', top: 0, right: 0,
              minWidth: 14, height: 14, borderRadius: 7,
              background: '#3D77A6', color: '#fff',
              fontSize: 8, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 2px',
            }}>
              {repeatCount === 0 ? '∞' : repeatCount}
            </span>
          )}
        </button>

        {/* Hide / minimise */}
        <button
          onClick={() => setIsMinimized(true)}
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
          style={{ background: 'rgba(30,50,68,0.08)', color: '#6B8299' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </button>

        {/* Reciter name — centred, tappable to open picker */}
        <button
          onClick={() => setShowPicker(v => !v)}
          className="flex-1 min-w-0 text-center active:opacity-70"
        >
          <span style={{ fontSize: 13, fontFamily: "'Cairo', sans-serif", fontWeight: 700, color: '#16283A' }}>
            {reciterName}
          </span>
        </button>

        {/* Surah · ayah label */}
        <span style={{ fontSize: 11, color: '#6B8299', fontFamily: "'Cairo', sans-serif", flexShrink: 0 }}>
          {info.surahName} · {toArabicNumerals(info.ayahNum)}
        </span>

        {/* Settings gear — opens reciter picker */}
        <button
          onClick={() => setShowPicker(v => !v)}
          className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 active:opacity-70"
          style={{
            background: showPicker ? '#3D77A618' : 'rgba(30,50,68,0.08)',
            color:      showPicker ? '#3D77A6'   : '#6B8299',
          }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="3"/>
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
          </svg>
        </button>
      </div>

      {/* ── Seek bar ─────────────────────────────────────────────────── */}
      <div className="flex items-center gap-2 px-4 py-1">
        <span style={{ fontSize: 10, color: '#6B8299', width: 28, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
          {fmtTime(progress)}
        </span>
        <div className="flex-1 relative h-5 flex items-center">
          <div className="absolute inset-x-0 h-1 rounded-full overflow-hidden" style={{ background: '#D7E3EC' }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, background: '#3D77A6' }} />
          </div>
          <input
            type="range" min={0} max={duration || 0} value={progress} onChange={seek}
            className="absolute inset-x-0 h-full opacity-0 cursor-pointer"
            style={{ WebkitAppearance: 'none' }}
          />
        </div>
        <span style={{ fontSize: 10, color: '#6B8299', width: 28, fontVariantNumeric: 'tabular-nums' }}>
          {fmtTime(duration)}
        </span>
      </div>

      {/* ── Controls row ─────────────────────────────────────────────── */}
      <div className="flex items-center justify-around px-4 pb-3 pt-1">

        {/* Speed */}
        <button
          onClick={() => setSpeedIdx(i => (i + 1) % SPEEDS.length)}
          className="w-11 h-11 rounded-xl flex items-center justify-center active:opacity-70"
          style={{ background: 'rgba(30,50,68,0.07)' }}
        >
          <span style={{ fontSize: 12, fontWeight: 800, color: '#1C3A56', letterSpacing: '-0.5px' }}>
            {currentSpeed}×
          </span>
        </button>

        {/* Prev ayah */}
        <button
          onClick={() => onChangeAyah(Math.max(1, info.ayahNum - 1))}
          disabled={info.ayahNum <= 1}
          className="w-11 h-11 flex items-center justify-center active:opacity-70"
          style={{ color: info.ayahNum <= 1 ? 'rgba(30,50,68,0.2)' : '#1C3A56' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="19 20 9 12 19 4 19 20"/>
            <line x1="5" y1="19" x2="5" y2="5" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </button>

        {/* Play / Pause */}
        <button
          onClick={togglePlay}
          className="w-[58px] h-[58px] rounded-full flex items-center justify-center shrink-0 active:scale-95 transition-transform"
          style={{ background: '#3D77A6', boxShadow: '0 4px 20px rgba(61,119,166,0.45)' }}
        >
          {isLoading
            ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin"/>
            : isPlaying
              ? <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
              : <svg width="20" height="20" viewBox="0 0 24 24" fill="#fff"><polygon points="5 3 19 12 5 21 5 3"/></svg>
          }
        </button>

        {/* Next ayah */}
        <button
          onClick={() => onChangeAyah(Math.min(info.totalAyahs, info.ayahNum + 1))}
          disabled={info.ayahNum >= info.totalAyahs}
          className="w-11 h-11 flex items-center justify-center active:opacity-70"
          style={{ color: info.ayahNum >= info.totalAyahs ? 'rgba(30,50,68,0.2)' : '#1C3A56' }}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <polygon points="5 4 15 12 5 20 5 4"/>
            <line x1="19" y1="5" x2="19" y2="19" stroke="currentColor" strokeWidth="2"/>
          </svg>
        </button>

        {/* Repeat */}
        <button
          onClick={cycleRepeat}
          className="w-11 h-11 rounded-xl flex items-center justify-center relative active:opacity-70"
          style={{
            background: repeatCount !== 1 ? '#3D77A615' : 'rgba(30,50,68,0.07)',
            color:      repeatCount !== 1 ? '#3D77A6'   : '#6B8299',
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="17 1 21 5 17 9"/>
            <path d="M3 11V9a4 4 0 0 1 4-4h14"/>
            <polyline points="7 23 3 19 7 15"/>
            <path d="M21 13v2a4 4 0 0 1-4 4H3"/>
          </svg>
          {repeatCount !== 1 && (
            <span style={{
              position: 'absolute', top: 4, right: 4,
              minWidth: 14, height: 14, borderRadius: 7,
              background: '#3D77A6', color: '#fff',
              fontSize: 8, fontWeight: 800,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: '0 2px',
            }}>
              {repeatCount === 0 ? '∞' : repeatCount}
            </span>
          )}
        </button>

      </div>
    </div>
  );
}
