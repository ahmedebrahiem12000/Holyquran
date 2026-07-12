import React, { useState, useEffect } from 'react';
import { toHijri, toArabicNumerals } from '@/lib/hijri';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';

/* ── Design tokens ─────────────────────────────────────────────────────── */
const C = {
  gold:       'var(--ic-gold)',
  goldLight:  'var(--ic-gold-light)',
  brownDark:  'var(--ic-brown-dark)',
  navBg:      'var(--ic-nav-bg)',
  ivory:      'var(--ic-ivory)',
  ivoryDark:  'var(--ic-ivory-dark)',
  text:       'var(--ic-text)',
  subtext:    'var(--ic-subtext)',
  shadow:     'var(--ic-shadow)',
  shadowLg:   'var(--ic-shadow-lg)',
  card:       'var(--ic-card)',
};

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [hijriToday, setHijriToday] = useState<{day: number, month: number, year: number, monthName: string} | null>(null);

  useEffect(() => { setHijriToday(toHijri(new Date())); }, []);

  const getDaysInMonth = (y: number, m: number) => new Date(y, m + 1, 0).getDate();
  const getFirstDayOfMonth = (y: number, m: number) => new Date(y, m, 1).getDay();

  const daysInMonth = getDaysInMonth(currentDate.getFullYear(), currentDate.getMonth());
  const firstDay = getFirstDayOfMonth(currentDate.getFullYear(), currentDate.getMonth());

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const weekDays = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];

  return (
    <div dir="rtl" className="min-h-screen" style={{ background: C.ivory, fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Today hero card ──────────────────────────────────────────────── */}
      <div
        className="relative px-4 pt-4 pb-6"
        style={{
          background: `linear-gradient(135deg, #B9D6E8 0%, #D9E8F2 60%, ${C.ivory} 100%)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url(/assets/bg_mosque_day.png)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center"
              style={{ background: C.gold }}
            >
              <Calendar size={20} color="#fff" />
            </div>
            <div>
              <h1 className="font-bold text-xl" style={{ color: C.text }}>التقويم الإسلامي</h1>
              <p style={{ fontSize: 12, color: C.subtext }}>Islamic Calendar</p>
            </div>
          </div>

          {hijriToday && (
            <div
              className="rounded-3xl p-6 text-center relative overflow-hidden"
              style={{
                background: C.navBg,
                boxShadow: `0 6px 28px ${C.shadowLg}`,
              }}
            >
              {/* Mosque image background */}
              <div
                className="absolute inset-0 opacity-20 rounded-3xl"
                style={{
                  backgroundImage: `url(/assets/bg_mosque_sunset.png)`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              />
              <div className="relative z-10">
                <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', marginBottom: 4 }}>اليوم</p>
                <p
                  className="font-serif font-bold"
                  style={{ fontSize: 64, color: '#fff', lineHeight: 1, marginBottom: 4 }}
                >
                  {toArabicNumerals(hijriToday.day)}
                </p>
                <p className="font-serif font-bold" style={{ fontSize: 22, color: C.goldLight, marginBottom: 8 }}>
                  {hijriToday.monthName} {toArabicNumerals(hijriToday.year)} هـ
                </p>
                <div
                  className="inline-block px-5 py-2 rounded-2xl text-sm"
                  style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.85)' }}
                >
                  {new Date().toLocaleDateString('ar-SA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Month calendar ───────────────────────────────────────────────── */}
      <div className="px-4 py-4">
        <div
          className="rounded-3xl overflow-hidden"
          style={{ background: C.card, boxShadow: `0 4px 20px ${C.shadow}` }}
        >
          {/* Month navigation */}
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: `1px solid rgba(61,119,166,0.12)` }}
          >
            <button
              onClick={prevMonth}
              className="w-9 h-9 flex items-center justify-center rounded-xl"
              style={{ background: C.ivoryDark, color: C.brownDark }}
            >
              <ChevronRight size={20} />
            </button>
            <h3 className="font-bold" style={{ fontSize: 16, color: C.text }}>
              {currentDate.toLocaleDateString('ar-SA', { month: 'long', year: 'numeric' })}
            </h3>
            <button
              onClick={nextMonth}
              className="w-9 h-9 flex items-center justify-center rounded-xl"
              style={{ background: C.ivoryDark, color: C.brownDark }}
            >
              <ChevronLeft size={20} />
            </button>
          </div>

          <div className="p-4">
            {/* Week day headers */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {weekDays.map(day => (
                <div key={day} className="text-center py-1" style={{ fontSize: 11, color: C.subtext, fontWeight: 600 }}>
                  {day}
                </div>
              ))}
            </div>

            {/* Days grid */}
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`empty-${i}`} className="h-12 rounded-xl" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const day = i + 1;
                const cellDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                const isToday = cellDate.toDateString() === new Date().toDateString();
                const hDate = toHijri(cellDate);

                return (
                  <div
                    key={day}
                    className="h-12 rounded-xl flex flex-col items-center justify-center relative transition-all"
                    style={{
                      background: isToday ? C.navBg : 'transparent',
                      border: isToday ? 'none' : `1px solid rgba(61,119,166,0.10)`,
                    }}
                  >
                    <span
                      className="font-bold leading-none"
                      style={{ fontSize: 13, color: isToday ? C.goldLight : C.text }}
                    >
                      {toArabicNumerals(hDate.day)}
                    </span>
                    <span
                      className="leading-none mt-0.5"
                      style={{ fontSize: 10, color: isToday ? 'rgba(255,255,255,0.6)' : C.subtext }}
                    >
                      {day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
