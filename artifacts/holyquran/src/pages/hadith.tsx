import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Library, BookCopy, FolderTree, ScrollText, ChevronRight,
  Search, Heart, Copy, ExternalLink, Hash, Star, Loader2, X,
  Check, BookOpen, ArrowRight, Volume2, VolumeX, Pause, Play, Square,
} from 'lucide-react';
import {
  getCollections, getBooks, getChapters, getHadithsByChapter,
  getHadithDetail, searchHadithsFallback, searchInCollection, SEARCH_COLLECTIONS,
  type HadithCollection, type HadithBook, type HadithChapter, type MockHadith,
} from '@/lib/hadithService';

const C = {
  gold:      'var(--ic-gold)',
  goldLight: 'var(--ic-gold-light)',
  brownDark: 'var(--ic-brown-dark)',
  brownMid:  'var(--ic-brown-mid)',
  navBg:     'var(--ic-nav-bg)',
  ivory:     'var(--ic-ivory)',
  ivoryDark: 'var(--ic-ivory-dark)',
  ivoryDeep: 'var(--ic-ivory-deep)',
  text:      'var(--ic-text)',
  subtext:   'var(--ic-subtext)',
  border:    'var(--ic-border)',
  card:      'var(--ic-card)',
};

type View =
  | { type: 'collections' }
  | { type: 'books'; collection: HadithCollection }
  | { type: 'chapters'; collection: HadithCollection; book: HadithBook }
  | { type: 'hadiths'; collection: HadithCollection; book: HadithBook; chapter: HadithChapter }
  | { type: 'detail'; hadith: MockHadith; collection: HadithCollection; book: HadithBook; chapter: HadithChapter };

function gradeInfo(grade: string) {
  const g = grade?.toLowerCase() || '';
  if (g.includes('sahih') || g === 'صحيح') return { label: 'صحيح', bg: '#14532d22', color: '#15803d' };
  if (g.includes('hasan') || g === 'حسن') return { label: 'حسن', bg: '#78350f22', color: '#b45309' };
  if (g.includes('daif') || g.includes('da\'if') || g === 'ضعيف') return { label: 'ضعيف', bg: '#7f1d1d22', color: '#b91c1c' };
  return { label: grade || '—', bg: `var(--ic-gold-18)`, color: C.gold };
}

function useFavorites() {
  const [favs, setFavs] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('hadith-favorites') || '[]'); }
    catch { return []; }
  });
  const toggle = useCallback((key: string) => {
    setFavs((prev) => {
      const next = prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key];
      localStorage.setItem('hadith-favorites', JSON.stringify(next));
      return next;
    });
  }, []);
  return { favs, toggle };
}

/* ─── Text-to-Speech hook ───────────────────────────────────── */
type TTSState = 'idle' | 'playing' | 'paused';

function useHadithTTS(text: string) {
  const [state, setState] = useState<TTSState>('idle');
  const [supported, setSupported] = useState(false);
  const uttRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    setSupported('speechSynthesis' in window);
    return () => { window.speechSynthesis?.cancel(); };
  }, []);

  /* Reset when text changes */
  useEffect(() => {
    window.speechSynthesis?.cancel();
    setState('idle');
  }, [text]);

  const play = useCallback(() => {
    if (!supported) return;
    if (state === 'paused') {
      window.speechSynthesis.resume();
      setState('playing');
      return;
    }
    window.speechSynthesis.cancel();
    const utt = new SpeechSynthesisUtterance(text);
    utt.lang = 'ar-SA';
    utt.rate = 0.85;
    utt.pitch = 1;

    /* Prefer an Arabic voice if available */
    const voices = window.speechSynthesis.getVoices();
    const arVoice = voices.find((v) => v.lang.startsWith('ar')) ?? null;
    if (arVoice) utt.voice = arVoice;

    utt.onstart  = () => setState('playing');
    utt.onend    = () => setState('idle');
    utt.onerror  = () => setState('idle');
    utt.onpause  = () => setState('paused');
    utt.onresume = () => setState('playing');

    uttRef.current = utt;
    window.speechSynthesis.speak(utt);
    setState('playing');
  }, [supported, state, text]);

  const pause = useCallback(() => {
    window.speechSynthesis?.pause();
    setState('paused');
  }, []);

  const stop = useCallback(() => {
    window.speechSynthesis?.cancel();
    setState('idle');
  }, []);

  return { state, supported, play, pause, stop };
}

function Breadcrumbs({ items, onNavigate }: { items: { label: string; view?: View }[]; onNavigate: (v: View) => void }) {
  return (
    <nav className="flex flex-wrap items-center gap-1 mb-5 text-sm" dir="rtl">
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight size={14} style={{ color: C.subtext, transform: 'scaleX(-1)' }} />}
          {item.view ? (
            <button onClick={() => onNavigate(item.view!)} style={{ color: C.gold }} className="hover:underline font-medium transition-colors">
              {item.label}
            </button>
          ) : (
            <span style={{ color: C.subtext }}>{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

function Pagination({ currentPage, next, previous, onChange }: { currentPage: number; next: number | null; previous: number | null; onChange: (p: number) => void }) {
  if (!next && !previous) return null;
  return (
    <div className="flex items-center justify-center gap-3 mt-6" dir="rtl">
      <button
        disabled={!previous}
        onClick={() => previous && onChange(previous)}
        style={{ background: previous ? C.gold : C.ivoryDeep, color: previous ? '#fff' : C.subtext }}
        className="px-4 py-2 rounded-2xl text-sm font-semibold transition disabled:cursor-not-allowed"
      >
        السابق
      </button>
      <span style={{ color: C.subtext }} className="text-sm">صفحة {currentPage}</span>
      <button
        disabled={!next}
        onClick={() => next && onChange(next)}
        style={{ background: next ? C.gold : C.ivoryDeep, color: next ? '#fff' : C.subtext }}
        className="px-4 py-2 rounded-2xl text-sm font-semibold transition disabled:cursor-not-allowed"
      >
        التالي
      </button>
    </div>
  );
}

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      onClick={() => { navigator.clipboard.writeText(text).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}
      style={{ background: C.ivoryDark, color: copied ? '#15803d' : C.brownMid, border: `1px solid ${C.border}` }}
      className="flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-medium transition"
      title="نسخ"
    >
      {copied ? <Check size={15} /> : <Copy size={15} />}
      {copied ? 'تم النسخ' : 'نسخ'}
    </button>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* CollectionsView                                              */
/* ──────────────────────────────────────────────────────────── */
function CollectionsView({ onNavigate }: { onNavigate: (v: View) => void }) {
  const [collections, setCollections] = useState<HadithCollection[]>([]);
  const [mode, setMode] = useState<'api' | 'mock'>('mock');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getCollections().then((r) => { setCollections(r.items); setMode(r.mode); setLoading(false); });
  }, []);

  const filtered = collections.filter((c) => !search || c.name.includes(search));

  return (
    <div dir="rtl">

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-40 rounded-[22px] animate-pulse" style={{ background: C.ivoryDark }} />
            ))
          : filtered.map((col) => (
              <button
                key={col.key}
                onClick={() => onNavigate({ type: 'books', collection: col })}
                className="text-right p-5 rounded-[22px] transition-all hover:-translate-y-1 hover:shadow-lg cursor-pointer"
                style={{ background: C.ivory, border: `1px solid ${C.border}` }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h3 className="font-bold text-base leading-snug" style={{ color: C.text }}>{col.name}</h3>
                  <ArrowRight size={16} style={{ color: C.gold, transform: 'scaleX(-1)', flexShrink: 0, marginTop: 3 }} />
                </div>
                <p className="text-sm leading-7 mb-4" style={{ color: C.subtext }}>{col.shortIntro || 'مجموعة حديثية من كتب السنة النبوية.'}</p>
                <div className="flex flex-wrap gap-2">
                  <span className="text-xs px-3 py-1 rounded-full" style={{ background: `var(--ic-gold-15)`, color: C.gold }}>
                    {(col.totalAvailableHadith || col.totalHadith || 0).toLocaleString('ar-EG')} حديث
                  </span>
                  {col.hasChapters && (
                    <span className="text-xs px-3 py-1 rounded-full" style={{ background: C.ivoryDark, color: C.subtext }}>يدعم الأبواب</span>
                  )}
                </div>
              </button>
            ))}
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* BooksView                                                    */
/* ──────────────────────────────────────────────────────────── */
function BooksView({ collection, onNavigate }: { collection: HadithCollection; onNavigate: (v: View) => void }) {
  const [result, setResult] = useState<{ items: HadithBook[]; currentPage: number; next: number | null; previous: number | null }>({ items: [], currentPage: 1, next: null, previous: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    getBooks(collection.key, page, 10).then((r) => { setResult(r); setLoading(false); });
  }, [collection.key, page]);

  return (
    <div dir="rtl">
      <Breadcrumbs
        items={[{ label: 'المجموعات', view: { type: 'collections' } }, { label: collection.name }]}
        onNavigate={onNavigate}
      />
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `var(--ic-gold-18)` }}>
          <BookCopy size={20} style={{ color: C.gold }} />
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: C.text }}>كتب {collection.name}</h2>
          <p className="text-sm" style={{ color: C.subtext }}>اختر كتابًا ثم انتقل إلى الأبواب.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-28 rounded-[20px] animate-pulse" style={{ background: C.ivoryDark }} />)
          : result.items.map((book) => (
              <button
                key={book.bookNumber}
                onClick={() => onNavigate({ type: 'chapters', collection, book })}
                className="text-right p-4 rounded-[20px] transition-all hover:shadow-md cursor-pointer"
                style={{ background: C.ivory, border: `1px solid ${C.border}` }}
              >
                <div className="flex items-center justify-between gap-3 mb-2">
                  <h3 className="font-bold" style={{ color: C.text }}>{book.name}</h3>
                  <span className="text-xs px-3 py-1 rounded-full" style={{ background: `var(--ic-gold-15)`, color: C.gold }}>#{book.bookNumber}</span>
                </div>
                <p className="text-sm" style={{ color: C.subtext }}>
                  من {book.hadithStartNumber || '—'} إلى {book.hadithEndNumber || '—'} • {book.numberOfHadith || '—'} حديث
                </p>
              </button>
            ))}
      </div>
      <Pagination currentPage={result.currentPage} next={result.next} previous={result.previous} onChange={setPage} />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* ChaptersView                                                 */
/* ──────────────────────────────────────────────────────────── */
function ChaptersView({ collection, book, onNavigate }: { collection: HadithCollection; book: HadithBook; onNavigate: (v: View) => void }) {
  const [result, setResult] = useState<{ items: HadithChapter[]; currentPage: number; next: number | null; previous: number | null }>({ items: [], currentPage: 1, next: null, previous: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    getChapters(collection.key, book.bookNumber, page, 10).then((r) => { setResult(r); setLoading(false); });
  }, [collection.key, book.bookNumber, page]);

  return (
    <div dir="rtl">
      <Breadcrumbs
        items={[
          { label: 'المجموعات', view: { type: 'collections' } },
          { label: collection.name, view: { type: 'books', collection } },
          { label: book.name },
        ]}
        onNavigate={onNavigate}
      />
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `var(--ic-gold-18)` }}>
          <FolderTree size={20} style={{ color: C.gold }} />
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: C.text }}>أبواب {book.name}</h2>
          <p className="text-sm" style={{ color: C.subtext }}>اختر بابًا لعرض أحاديثه.</p>
        </div>
      </div>

      <div className="space-y-3">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 rounded-[20px] animate-pulse" style={{ background: C.ivoryDark }} />)
          : result.items.map((chapter) => (
              <button
                key={chapter.chapterId}
                onClick={() => onNavigate({ type: 'hadiths', collection, book, chapter })}
                className="w-full text-right p-4 rounded-[20px] transition-all hover:shadow-md cursor-pointer flex items-center justify-between gap-4"
                style={{ background: C.ivory, border: `1px solid ${C.border}` }}
              >
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold mb-1" style={{ color: C.text }}>{chapter.chapterTitle}</h3>
                  {chapter.intro && <p className="text-sm" style={{ color: C.subtext }}>{chapter.intro}</p>}
                </div>
                <span className="text-xs px-3 py-1 rounded-full flex-shrink-0" style={{ background: `var(--ic-gold-15)`, color: C.gold }}>
                  {chapter.chapterNumber}
                </span>
              </button>
            ))}
      </div>
      <Pagination currentPage={result.currentPage} next={result.next} previous={result.previous} onChange={setPage} />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* HadithsView                                                  */
/* ──────────────────────────────────────────────────────────── */
function HadithsView({ collection, book, chapter, onNavigate }: { collection: HadithCollection; book: HadithBook; chapter: HadithChapter; onNavigate: (v: View) => void }) {
  const [result, setResult] = useState<{ items: MockHadith[]; currentPage: number; next: number | null; previous: number | null }>({ items: [], currentPage: 1, next: null, previous: null });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [fallback, setFallback] = useState<MockHadith[]>([]);

  useEffect(() => {
    setLoading(true);
    getHadithsByChapter(collection.key, book.bookNumber, chapter.chapterId, page, 10).then((r) => { setResult(r); setLoading(false); });
  }, [collection.key, book.bookNumber, chapter.chapterId, page]);

  const items = query.trim()
    ? result.items.filter((h) => `${h.title} ${h.arabic} ${h.translation} ${h.chapterTitle}`.toLowerCase().includes(query.toLowerCase()))
    : result.items;

  useEffect(() => {
    if (query.trim() && items.length === 0) {
      searchHadithsFallback(query).then(setFallback);
    } else {
      setFallback([]);
    }
  }, [query, items.length]);

  return (
    <div dir="rtl">
      <Breadcrumbs
        items={[
          { label: 'المجموعات', view: { type: 'collections' } },
          { label: collection.name, view: { type: 'books', collection } },
          { label: book.name, view: { type: 'chapters', collection, book } },
          { label: chapter.chapterTitle },
        ]}
        onNavigate={onNavigate}
      />
      <div className="flex items-start gap-3 mb-5">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `var(--ic-gold-18)` }}>
          <ScrollText size={20} style={{ color: C.gold }} />
        </div>
        <div>
          <h2 className="text-lg font-bold" style={{ color: C.text }}>{chapter.chapterTitle}</h2>
          <p className="text-sm" style={{ color: C.subtext }}>اضغط على حديث لعرض تفاصيله الكاملة.</p>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-5" style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}>
        <Search size={16} style={{ color: C.subtext }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في أحاديث هذا الباب..." className="flex-1 bg-transparent text-sm outline-none" style={{ color: C.text }} />
        {query && <button onClick={() => setQuery('')}><X size={14} style={{ color: C.subtext }} /></button>}
      </div>

      <div className="space-y-4">
        {loading
          ? <>
              <p className="text-center text-xs mb-3" style={{ color: C.subtext }}>جارٍ تحميل الأحاديث من المصادر الأصلية…</p>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-40 rounded-[20px] animate-pulse" style={{ background: C.ivoryDark }} />)}
            </>
          : items.length === 0 && !fallback.length
            ? <p className="text-center py-10 text-sm" style={{ color: C.subtext }}>لا توجد أحاديث متاحة في هذا النطاق من المصدر.</p>
            : items.map((hadith) => {
                const grade = hadith.grades?.[0]?.grade || '';
                const gi = gradeInfo(grade);
                return (
                  <article
                    key={hadith.id}
                    onClick={() => onNavigate({ type: 'detail', hadith, collection, book, chapter })}
                    className="p-5 rounded-[20px] cursor-pointer transition-all hover:shadow-md"
                    style={{ background: C.ivory, border: `1px solid ${C.border}` }}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {grade && <span className="text-xs px-2 py-1 rounded-full font-semibold" style={{ background: gi.bg, color: gi.color }}>{gi.label}</span>}
                        <span className="text-xs px-2 py-1 rounded-full" style={{ background: `var(--ic-gold-15)`, color: C.gold }}>#{hadith.number}</span>
                      </div>
                    </div>
                    <p className="text-xl leading-[2.2] mb-3 font-amiri line-clamp-4" style={{ fontFamily: 'Amiri, serif', color: C.text, direction: 'rtl' }}>{hadith.arabic}</p>
                    {hadith.narrator && <p className="text-sm" style={{ color: C.subtext }}>الراوي: {hadith.narrator}</p>}
                    {hadith.bookName && <p className="text-xs mt-1" style={{ color: C.subtext }}>{hadith.collectionName} • {hadith.bookName}</p>}
                  </article>
                );
              })}
      </div>

      {fallback.length > 0 && (
        <div className="mt-6 p-4 rounded-[20px]" style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}>
          <h3 className="font-bold mb-3 text-sm" style={{ color: C.text }}>نتائج بديلة من مجموعات أخرى</h3>
          <div className="space-y-2">
            {fallback.map((h) => (
              <div key={h.id} className="text-sm p-3 rounded-2xl" style={{ background: C.ivory, border: `1px solid ${C.border}` }}>
                <span className="font-semibold block" style={{ color: C.text }}>{h.collectionName} • {h.bookName}</span>
                <span style={{ color: C.subtext }}>{h.chapterTitle}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      <Pagination currentPage={result.currentPage} next={result.next} previous={result.previous} onChange={setPage} />
    </div>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* DetailView                                                   */
/* ──────────────────────────────────────────────────────────── */
function DetailView({ hadith: initialHadith, collection, book, chapter, onNavigate }: { hadith: MockHadith; collection: HadithCollection; book: HadithBook; chapter: HadithChapter; onNavigate: (v: View) => void }) {
  const [hadith, setHadith] = useState<MockHadith | null>(initialHadith);
  const [loading, setLoading] = useState(false);
  const { favs, toggle } = useFavorites();
  const tts = useHadithTTS(hadith?.arabic ?? '');

  useEffect(() => {
    if (!initialHadith.arabic && initialHadith.urn) {
      setLoading(true);
      getHadithDetail({ collectionName: collection.key, hadithNumber: initialHadith.number, urn: String(initialHadith.urn) })
        .then((r) => { setHadith(r.item); setLoading(false); });
    }
  }, [initialHadith.id]);

  if (loading) return <div className="h-96 rounded-[24px] animate-pulse" style={{ background: C.ivoryDark }} />;
  if (!hadith) return <p className="text-center py-16" style={{ color: C.subtext }}>تعذّر تحميل الحديث.</p>;

  const favKey = `${hadith.collection}:${hadith.number}`;
  const isFav = favs.includes(favKey);
  const grade = hadith.grades?.[0]?.grade || '';
  const gi = gradeInfo(grade);

  return (
    <div dir="rtl">
      <Breadcrumbs
        items={[
          { label: 'المجموعات', view: { type: 'collections' } },
          { label: collection.name, view: { type: 'books', collection } },
          { label: book.name, view: { type: 'chapters', collection, book } },
          { label: chapter.chapterTitle, view: { type: 'hadiths', collection, book, chapter } },
          { label: `حديث ${hadith.number}` },
        ]}
        onNavigate={onNavigate}
      />

      <div className="flex flex-wrap items-center gap-2 mb-4 text-sm">
        <span className="px-3 py-1 rounded-full" style={{ background: `var(--ic-gold-15)`, color: C.gold }}>{hadith.collectionName || collection.name}</span>
        {grade && <span className="px-3 py-1 rounded-full font-semibold" style={{ background: gi.bg, color: gi.color }}>{gi.label}</span>}
        <span className="px-3 py-1 rounded-full" style={{ background: C.ivoryDark, color: C.subtext }}>حديث #{hadith.number}</span>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <h2 className="text-xl font-bold" style={{ color: C.text }}>{hadith.title}</h2>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => toggle(favKey)}
            style={{ background: isFav ? `var(--ic-gold-20)` : C.ivoryDark, color: isFav ? C.gold : C.subtext, border: `1px solid ${C.border}` }}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-medium transition"
          >
            <Heart size={15} fill={isFav ? C.gold : 'none'} />
            {isFav ? 'محفوظ' : 'حفظ'}
          </button>
          <CopyBtn text={hadith.arabic} />
          {hadith.sourceUrl && (
            <a href={hadith.sourceUrl} target="_blank" rel="noopener noreferrer"
              style={{ background: C.ivoryDark, color: C.brownMid, border: `1px solid ${C.border}` }}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-sm font-medium transition"
            >
              <ExternalLink size={15} />
              المصدر
            </a>
          )}
        </div>
      </div>

      <div className="p-6 rounded-[24px] mb-3" style={{ background: C.navBg }}>
        <p className="text-2xl leading-[2.4] text-right" style={{ fontFamily: 'Amiri, serif', color: '#F7FAFC', lineHeight: 2.5 }}>
          {hadith.arabic}
        </p>
      </div>

      {/* ── Audio controls ── */}
      {tts.supported && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-[18px] mb-5"
          style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}
          dir="rtl"
        >
          <Volume2 size={18} style={{ color: C.gold, flexShrink: 0 }} />
          <span className="text-sm font-medium flex-1" style={{ color: C.text }}>
            {tts.state === 'idle'   && 'استمع للحديث'}
            {tts.state === 'playing' && 'جارٍ التشغيل…'}
            {tts.state === 'paused'  && 'متوقف مؤقتاً'}
          </span>
          {/* Play / Pause */}
          <button
            onClick={tts.state === 'playing' ? tts.pause : tts.play}
            className="flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-semibold transition"
            style={{ background: C.gold, color: '#fff' }}
          >
            {tts.state === 'playing'
              ? <><Pause size={14} /> إيقاف مؤقت</>
              : tts.state === 'paused'
                ? <><Play size={14} /> استمرار</>
                : <><Play size={14} /> استمع</>}
          </button>
          {/* Stop — only while active */}
          {tts.state !== 'idle' && (
            <button
              onClick={tts.stop}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl text-sm transition"
              style={{ background: `var(--ic-gold-20)`, color: C.gold, border: `1px solid ${C.border}` }}
            >
              <Square size={13} fill={C.gold} /> إيقاف
            </button>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { icon: <Hash size={14} />, label: 'رقم الحديث', value: hadith.number },
          { icon: <BookOpen size={14} />, label: 'الكتاب', value: hadith.bookName || book.name },
          { icon: <FolderTree size={14} />, label: 'الباب', value: hadith.chapterTitle || chapter.chapterTitle },
          { icon: <Star size={14} />, label: 'الراوي', value: hadith.narrator || '—' },
        ].map(({ icon, label, value }) => (
          <div key={label} className="p-4 rounded-[18px]" style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}>
            <div className="flex items-center gap-2 mb-2" style={{ color: C.gold }}>{icon}<span className="text-xs font-bold">{label}</span></div>
            <p className="text-sm leading-6" style={{ color: C.text }}>{value}</p>
          </div>
        ))}
      </div>

      {hadith.translation && (
        <div className="p-5 rounded-[20px] mb-4" style={{ background: C.ivory, border: `1px solid ${C.border}` }}>
          <p className="text-xs font-bold mb-2" style={{ color: C.gold }}>الترجمة الإنجليزية</p>
          <p className="text-sm leading-8 text-left" dir="ltr" style={{ color: C.subtext }}>{hadith.translation}</p>
        </div>
      )}
    </div>
  );
}

/* ──────────────────────────────────────────────────────────── */
/* Main Page                                                    */
/* ──────────────────────────────────────────────────────────── */
export default function HadithPage() {
  const [view, setView] = useState<View>({ type: 'collections' });
  const [globalSearch, setGlobalSearch] = useState('');
  const [searchResults, setSearchResults] = useState<MockHadith[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(false);
  const [searchCol, setSearchCol] = useState(SEARCH_COLLECTIONS[0].key); // default: bukhari

  useEffect(() => {
    const q = globalSearch.trim();
    if (!q) { setSearchResults([]); setSearchError(false); return; }
    setSearching(true);
    setSearchError(false);
    const timer = setTimeout(async () => {
      try {
        const r = await searchInCollection(searchCol, q);
        setSearchResults(r);
      } catch {
        setSearchError(true);
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [globalSearch, searchCol]);

  const navigate = useCallback((v: View) => {
    setView(v);
    setGlobalSearch('');
    setSearchResults([]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const showSearch = globalSearch.trim().length > 0;

  return (
    <div style={{ minHeight: '100vh', background: C.ivory, fontFamily: 'Cairo, sans-serif' }}>
      <div style={{ maxWidth: 1000, margin: '0 auto', padding: '24px 16px 80px' }}>

        {/* Header */}
        <div className="rounded-[28px] mb-4 p-5 md:p-6" style={{ background: C.ivory, border: `1px solid ${C.border}` }} dir="rtl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: `var(--ic-gold-18)` }}>
              <BookOpen size={24} style={{ color: C.gold }} />
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: C.gold }}>متصفح الحديث الشريف</p>
              <h1 className="text-xl font-extrabold" style={{ color: C.text }}>الكتب والأبواب والأحاديث</h1>
            </div>
          </div>

          {/* Search input */}
          <div className="flex items-center gap-3 rounded-2xl px-4 py-3 mb-3" style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}>
            {searching ? <Loader2 size={16} style={{ color: C.gold }} className="animate-spin shrink-0" /> : <Search size={16} style={{ color: C.subtext, flexShrink: 0 }} />}
            <input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="ابحث في أحاديث المجموعة المختارة..."
              className="flex-1 bg-transparent text-sm outline-none"
              style={{ color: C.text, direction: 'rtl' }}
            />
            {globalSearch && <button onClick={() => { setGlobalSearch(''); setSearchResults([]); }}><X size={14} style={{ color: C.subtext }} /></button>}
          </div>

          {/* Collection selector chips */}
          <div className="flex gap-2 flex-wrap">
            {SEARCH_COLLECTIONS.map(col => (
              <button
                key={col.key}
                onClick={() => { setSearchCol(col.key); setSearchResults([]); }}
                className="text-xs px-3 py-1.5 rounded-full font-semibold transition-all"
                style={{
                  background: searchCol === col.key ? C.gold : `var(--ic-gold-12)`,
                  color: searchCol === col.key ? '#fff' : C.brownMid,
                  border: `1px solid ${searchCol === col.key ? C.gold : 'transparent'}`,
                }}
              >
                {col.name}
              </button>
            ))}
          </div>
        </div>

        {/* Search results */}
        {showSearch && (
          <div className="rounded-[24px] p-5 mb-6" style={{ background: C.ivory, border: `1px solid ${C.border}` }} dir="rtl">
            {searching && (
              <div className="flex flex-col items-center py-8 gap-3">
                <Loader2 size={28} style={{ color: C.gold }} className="animate-spin" />
                <p className="text-xs" style={{ color: C.subtext }}>
                  جارٍ البحث في {SEARCH_COLLECTIONS.find(c => c.key === searchCol)?.name}…
                  <br/><span className="opacity-60">قد يستغرق التحميل الأول بضع ثوانٍ</span>
                </p>
              </div>
            )}
            {!searching && searchError && (
              <p className="text-center py-6 text-sm" style={{ color: C.subtext }}>⚠️ تعذّر التحميل. تحقق من الاتصال وأعد المحاولة.</p>
            )}
            {!searching && !searchError && searchResults.length === 0 && (
              <p className="text-center py-6 text-sm" style={{ color: C.subtext }}>لا توجد نتائج لـ «{globalSearch}» في {SEARCH_COLLECTIONS.find(c => c.key === searchCol)?.name}.</p>
            )}
            {!searching && searchResults.length > 0 && (
              <p className="text-xs mb-3 font-semibold" style={{ color: C.gold }}>
                {searchResults.length} نتيجة في {SEARCH_COLLECTIONS.find(c => c.key === searchCol)?.name}
                {searchResults.length >= 30 ? ' (أول ٣٠)' : ''}
              </p>
            )}
            {!searching && searchResults.map((h) => {
              const gi = gradeInfo(h.grades?.[0]?.grade || '');
              return (
                <div
                  key={h.id}
                  onClick={() => {
                    const col: HadithCollection = { key: h.collection, name: h.collectionName, shortIntro: '', totalHadith: 0, totalAvailableHadith: 0, hasBooks: true, hasChapters: true };
                    const bk: HadithBook = { bookNumber: h.bookNumber, name: h.bookName || h.collectionName, numberOfHadith: 0, hadithStartNumber: 0, hadithEndNumber: 0 };
                    const ch: HadithChapter = { chapterId: h.chapterId, bookNumber: h.bookNumber, chapterNumber: h.chapterId, chapterTitle: h.chapterTitle || h.bookName, intro: null, ending: null };
                    navigate({ type: 'detail', hadith: h, collection: col, book: bk, chapter: ch });
                  }}
                  className="p-4 rounded-[18px] mb-3 cursor-pointer transition hover:shadow-md"
                  style={{ background: C.ivoryDark, border: `1px solid ${C.border}` }}
                >
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <span className="text-xs font-bold" style={{ color: C.gold }}>
                      ح{h.number}{h.bookName ? ` · ${h.bookName}` : ''}
                    </span>
                    {h.grades?.[0]?.grade && (
                      <span className="text-xs px-2 py-0.5 rounded-full flex-shrink-0" style={{ background: gi.bg, color: gi.color }}>{gi.label}</span>
                    )}
                  </div>
                  <p className="text-base leading-[2.2] mb-2 line-clamp-3" dir="rtl" style={{ fontFamily: 'Amiri, serif', color: C.text }}>{h.arabic}</p>
                </div>
              );
            })}
          </div>
        )}

        {/* Main content */}
        {!showSearch && (
          <div className="rounded-[28px] p-5 md:p-6" style={{ background: C.ivory, border: `1px solid ${C.border}` }}>
            {view.type === 'collections' && <CollectionsView onNavigate={navigate} />}
            {view.type === 'books' && <BooksView collection={view.collection} onNavigate={navigate} />}
            {view.type === 'chapters' && <ChaptersView collection={view.collection} book={view.book} onNavigate={navigate} />}
            {view.type === 'hadiths' && <HadithsView collection={view.collection} book={view.book} chapter={view.chapter} onNavigate={navigate} />}
            {view.type === 'detail' && <DetailView hadith={view.hadith} collection={view.collection} book={view.book} chapter={view.chapter} onNavigate={navigate} />}
          </div>
        )}
      </div>
    </div>
  );
}
