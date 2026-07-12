import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  BookOpen, Headphones, MessageCircle,
  Heart, Activity, Calendar as CalendarIcon,
  Compass,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { toHijri, toArabicNumerals } from '@/lib/hijri';

/* ── Design tokens ─────────────────────────────────────────────────────────── */
const C = {
  gold:       'var(--ic-gold)',
  goldLight:  'var(--ic-gold-light)',
  brownDark:  'var(--ic-brown-dark)',
  brownMid:   'var(--ic-brown-mid)',
  ivory:      'var(--ic-ivory)',
  ivoryDark:  'var(--ic-ivory-dark)',
  text:       'var(--ic-text)',
  subtext:    'var(--ic-subtext)',
  shadow:     'var(--ic-shadow)',
  shadowLg:   'var(--ic-shadow-lg)',
  card:       'var(--ic-card)',
};

/* ── Daily Ayah data ──────────────────────────────────────────────────────── */
const DAILY_AYAHS = [
  { ar: 'وَرَتِّلِ الْقُرْآنَ تَرْتِيلًا', en: 'And recite the Quran with measured recitation.', surah: 'سورة المزمل (٧٣:٤)' },
  { ar: 'إِنَّ مَعَ الْعُسْرِ يُسْرًا', en: 'Indeed, with hardship will be ease.', surah: 'سورة الشرح (٩٤:٦)' },
  { ar: 'وَاذْكُر رَّبَّكَ كَثِيرًا', en: 'And remember your Lord much.', surah: 'سورة آل عمران (٣:٤١)' },
  { ar: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ', en: 'Indeed, Allah is with the patient.', surah: 'سورة البقرة (٢:١٥٣)' },
  { ar: 'وَتَوَكَّلْ عَلَى اللَّهِ', en: 'And rely upon Allah.', surah: 'سورة الأحزاب (٣٣:٣)' },
];

/* ── Subcomponents ─────────────────────────────────────────────────────────── */
function GoldLine() {
  return (
    <div className="flex items-center gap-2 my-1">
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, ${C.gold}, transparent)` }} />
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
        <circle cx="7" cy="7" r="3" fill={C.gold} opacity="0.5"/>
        <path d="M7 1v12M1 7h12" stroke={C.gold} strokeWidth="1" opacity="0.4"/>
      </svg>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, ${C.gold}, transparent)` }} />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const { lastRead, readProgress } = useAppStore();
  const [, navigate] = useLocation();
  const [hijriDate, setHijriDate] = useState<{
    day: number; month: number; year: number; monthName: string;
  } | null>(null);

  useEffect(() => { setHijriDate(toHijri(new Date())); }, []);

  const readCount = Object.keys(readProgress).length;
  const readPct   = Math.round((readCount / 114) * 100);

  /* Pick ayah based on day of year */
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const todayAyah = DAILY_AYAHS[dayOfYear % DAILY_AYAHS.length];

  /* Feature cards — 3 top + 2 bottom (matching Islamic Companion layout) */
  const topFeatures = [
    {
      title: 'القرآن الكريم',
      desc: 'قراءة وتأمل',
      href: '/quran',
      img: '/assets/icon_quran.png',
      emoji: '📖',
    },
    {
      title: 'الأذكار',
      desc: 'ذكر يومي',
      href: '/azkar',
      img: '/assets/icon_azkar.png',
      emoji: '🤲',
    },
    {
      title: 'القبلة',
      desc: 'اتجاه القبلة',
      href: '/qibla',
      img: '/assets/icon_qibla.png',
      emoji: '🧭',
    },
  ];

  const bottomFeatures = [
    {
      title: 'مواقيت الصلاة',
      desc: 'لا تفوّت صلاة',
      href: '/prayer-times',
      img: '/assets/icon_prayer.png',
      emoji: '🕌',
    },
    {
      title: 'الصوتيات',
      desc: 'تلاوة القرآن',
      href: '/audio',
      img: '/assets/icon_audio.png',
      emoji: '🎧',
    },
  ];

  return (
    <div dir="rtl" className="min-h-screen pb-4" style={{ background: C.ivory, fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Hero Banner ────────────────────────────────────────────────────── */}
      <div className="px-4 pt-3 pb-2">
        <div
          className="ic-hero relative overflow-hidden"
          style={{
            borderRadius: 24,
            minHeight: 190,
            background: 'var(--ic-hero-bg)',
            boxShadow: `0 4px 24px ${C.shadowLg}`,
          }}
        >
          {/* Mosque background image */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(/assets/bg_mosque_day.png)`,
              backgroundSize: 'cover',
              backgroundPosition: 'center right',
              opacity: 0.45,
            }}
          />
          {/* Gradient overlay */}
          <div
            className="absolute inset-0"
            style={{
              background: 'var(--ic-hero-overlay)',
            }}
          />

          {/* Content */}
          <div className="relative z-10 p-5 pr-6" style={{ maxWidth: '65%' }}>
            <p
              className="font-serif leading-snug mb-2"
              style={{ fontSize: 18, fontWeight: 700, color: C.text, lineHeight: 1.55 }}
            >
              {todayAyah.ar}
            </p>
            <p
              className="font-serif text-sm mb-3"
              style={{ color: C.gold, fontWeight: 600 }}
            >
              {todayAyah.surah}
            </p>
            <GoldLine />
          </div>
        </div>
      </div>

      {/* ── Hijri date + progress strip ──────────────────────────────────── */}
      {hijriDate && (
        <div className="px-4 mb-3">
          <div
            className="flex items-center justify-between px-4 py-2.5 rounded-2xl"
            style={{ background: C.card, boxShadow: `0 2px 12px ${C.shadow}` }}
          >
            <div>
              <p className="font-serif text-sm font-bold" style={{ color: C.text }}>
                {toArabicNumerals(hijriDate.day)} {hijriDate.monthName} {toArabicNumerals(hijriDate.year)} هـ
              </p>
              <p style={{ fontSize: 11, color: C.subtext }}>
                {new Date().toLocaleDateString('ar-SA', { weekday: 'long', day: 'numeric', month: 'long' })}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div
                className="flex flex-col items-center justify-center rounded-xl px-3 py-1.5"
                style={{ background: `var(--ic-gold-14)` }}
              >
                <span className="font-bold text-lg leading-none" style={{ color: C.gold }}>
                  {toArabicNumerals(readPct)}%
                </span>
                <span style={{ fontSize: 10, color: C.subtext }}>مقروء</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Continue reading ──────────────────────────────────────────────── */}
      {lastRead && (
        <div className="px-4 mb-3">
          <div
            className="ic-card-hover flex items-center gap-4 px-4 py-3 cursor-pointer"
            style={{
              background: C.card,
              borderRadius: 20,
              boxShadow: `0 2px 14px ${C.shadow}`,
              border: `1.5px solid rgba(61,119,166,0.18)`,
            }}
            onClick={() => {
              if (lastRead.page) sessionStorage.setItem('surahTargetPage', String(lastRead.page));
              navigate(`/quran/${lastRead.surahNumber}`);
            }}
          >
            <div
              className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 text-2xl"
              style={{ background: C.ivoryDark }}
            >
              📖
            </div>
            <div className="flex-1">
              <p className="font-bold text-sm" style={{ color: C.text }}>
                متابعة القراءة
              </p>
              <p style={{ fontSize: 12, color: C.subtext }}>
                {lastRead.page
                  ? `ص${toArabicNumerals(lastRead.page)} · الآية ${toArabicNumerals(lastRead.ayahNumber)}`
                  : `سورة رقم ${toArabicNumerals(lastRead.surahNumber)} · الآية ${toArabicNumerals(lastRead.ayahNumber)}`}
              </p>
            </div>
            <span
              className="text-xs font-semibold px-3 py-1.5 rounded-xl"
              style={{ background: C.gold, color: '#fff' }}
            >
              تابع
            </span>
          </div>
        </div>
      )}

      {/* ── Top 3 Feature Cards ───────────────────────────────────────────── */}
      <div className="px-4 mb-3">
        <div className="grid grid-cols-3 gap-3">
          {topFeatures.map((f) => (
            <Link key={f.href} href={f.href}>
              <div
                className="ic-card-hover flex flex-col items-center py-5 px-2 cursor-pointer"
                style={{
                  background: C.card,
                  borderRadius: 22,
                  boxShadow: `0 2px 14px ${C.shadow}`,
                }}
              >
                {/* Icon circle */}
                <div
                  className="flex items-center justify-center mb-3"
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: '50%',
                    background: C.ivoryDark,
                    fontSize: 32,
                  }}
                >
                  {f.emoji}
                </div>
                <p className="font-bold text-center leading-tight" style={{ fontSize: 13, color: C.text }}>
                  {f.title}
                </p>
                <p className="text-center mt-0.5" style={{ fontSize: 10, color: C.subtext }}>
                  {f.desc}
                </p>
                {/* Gold underline */}
                <span className="ic-gold-line" />
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Bottom 2 Feature Cards (wide) ────────────────────────────────── */}
      <div className="px-4 mb-4">
        <div className="grid grid-cols-2 gap-3">
          {bottomFeatures.map((f) => (
            <Link key={f.href} href={f.href}>
              <div
                className="ic-card-hover flex items-center gap-3 px-4 py-4 cursor-pointer"
                style={{
                  background: C.card,
                  borderRadius: 22,
                  boxShadow: `0 2px 14px ${C.shadow}`,
                }}
              >
                {/* Icon circle */}
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: '50%',
                    background: C.ivoryDark,
                    fontSize: 26,
                  }}
                >
                  {f.emoji}
                </div>
                <div>
                  <p className="font-bold leading-tight" style={{ fontSize: 13, color: C.text }}>
                    {f.title}
                  </p>
                  <p style={{ fontSize: 10, color: C.subtext }}>{f.desc}</p>
                  <span className="ic-gold-line" style={{ margin: '5px 0 0' }} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── Extra tools row ───────────────────────────────────────────────── */}
      <div className="px-4">
        <div className="grid grid-cols-2 gap-3">
          <Link href="/tasbeeh">
            <div
              className="ic-card-hover flex items-center gap-3 px-4 py-4 cursor-pointer"
              style={{
                background: C.card,
                borderRadius: 22,
                boxShadow: `0 2px 14px ${C.shadow}`,
              }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{ width: 52, height: 52, borderRadius: '50%', background: C.ivoryDark, fontSize: 26 }}
              >
                📿
              </div>
              <div>
                <p className="font-bold" style={{ fontSize: 13, color: C.text }}>المسبحة</p>
                <p style={{ fontSize: 10, color: C.subtext }}>عداد التسبيح</p>
                <span className="ic-gold-line" style={{ margin: '5px 0 0' }} />
              </div>
            </div>
          </Link>
          <Link href="/hadith">
            <div
              className="ic-card-hover flex items-center gap-3 px-4 py-4 cursor-pointer"
              style={{
                background: C.card,
                borderRadius: 22,
                boxShadow: `0 2px 14px ${C.shadow}`,
              }}
            >
              <div
                className="flex items-center justify-center shrink-0"
                style={{ width: 52, height: 52, borderRadius: '50%', background: C.ivoryDark, fontSize: 26 }}
              >
                📚
              </div>
              <div>
                <p className="font-bold" style={{ fontSize: 13, color: C.text }}>الحديث</p>
                <p style={{ fontSize: 10, color: C.subtext }}>السنة النبوية</p>
                <span className="ic-gold-line" style={{ margin: '5px 0 0' }} />
              </div>
            </div>
          </Link>
        </div>
      </div>

    </div>
  );
}
