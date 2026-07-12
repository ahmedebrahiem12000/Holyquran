import React, { useRef, useEffect, useState } from 'react';
import { Link, useLocation } from 'wouter';
import {
  Home, BookOpen, Headphones, MessageCircle,
  Activity, Heart, Moon, Sun, Bell, BellOff,
  ChevronLeft, Navigation, Check, Palette,
} from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { READING_THEMES, READING_THEME_ORDER } from '@/lib/reading-themes';
import { useHourlySalawatNotif, requestNotificationPermission } from '@/lib/salawat-notif';

/* ── Design tokens ─────────────────────────────────────────────────────────── */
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
  card:       'var(--ic-card)',
};

/* Gold divider — shared decoration */
export function GoldDivider() {
  return (
    <div className="flex items-center gap-2 py-1">
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to left, ${C.gold}, transparent)` }} />
      <span style={{ color: C.gold, fontSize: 11 }}>✦</span>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, ${C.gold}, transparent)` }} />
    </div>
  );
}

/* ── Appearance dropdown ────────────────────────────────────────────────────── */
function AppearanceDropdown() {
  const { darkMode, setDarkMode, readingTheme, setReadingTheme } = useAppStore();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  /* close on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const active = readingTheme || 'azure';

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <button
        onClick={() => setOpen(v => !v)}
        className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
        style={{
          background: open ? C.gold : 'rgba(61,119,166,0.08)',
          color: open ? '#fff' : C.brownDark,
        }}
      >
        <Palette size={18} />
      </button>

      {/* Dropdown panel */}
      {open && (
        <div
          className="absolute top-11 right-0 z-50 rounded-2xl shadow-xl"
          style={{
            background: C.card,
            border: `1px solid var(--ic-gold-20)`,
            width: 252,
            padding: '14px 14px 12px',
            boxShadow: `0 8px 32px var(--ic-shadow-lg)`,
          }}
        >
          {/* Section label */}
          <p style={{ fontSize: 11, color: C.subtext, fontWeight: 700, letterSpacing: '0.4px', marginBottom: 12 }}>
            مظهر التطبيق
          </p>

          {/* Colour swatches */}
          <div className="flex items-center justify-between mb-3">
            {READING_THEME_ORDER.map(id => {
              const t = READING_THEMES[id];
              const isActive = active === id;
              return (
                <button
                  key={id}
                  onClick={() => { setReadingTheme(id); }}
                  className="flex flex-col items-center gap-1 active:scale-90 transition-transform"
                  style={{ minWidth: 32 }}
                >
                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      background: t.swatch,
                      border: isActive ? `2.5px solid ${C.gold}` : '2.5px solid transparent',
                      boxShadow: isActive ? `0 0 0 2px var(--ic-gold-30)` : '0 2px 6px rgba(0,0,0,0.12)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'border 0.15s, box-shadow 0.15s',
                    }}
                  >
                    {isActive && (
                      <Check size={13} style={{ color: id === 'night' ? '#E8DFCF' : '#fff', strokeWidth: 3 }} />
                    )}
                  </div>
                  <span style={{ fontSize: 8, color: isActive ? C.gold : C.subtext, fontWeight: isActive ? 700 : 400, textAlign: 'center', lineHeight: 1.2 }}>
                    {t.name.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'var(--ic-gold-14)', margin: '4px 0 10px' }} />

          {/* Dark mode row */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="w-full flex items-center justify-between px-3 py-2 rounded-xl transition-colors"
            style={{ background: darkMode ? 'var(--ic-gold-18)' : 'rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-center gap-2">
              {darkMode
                ? <Sun size={15} style={{ color: C.gold }} />
                : <Moon size={15} style={{ color: C.subtext }} />
              }
              <span style={{ fontSize: 12, fontFamily: "'Cairo', sans-serif", color: darkMode ? C.gold : C.text, fontWeight: 600 }}>
                {darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              </span>
            </div>
            {/* Toggle pill */}
            <div
              style={{
                width: 36, height: 20, borderRadius: 10,
                background: darkMode ? C.gold : 'rgba(0,0,0,0.15)',
                position: 'relative',
                transition: 'background 0.2s',
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  top: 2,
                  right: darkMode ? 2 : undefined,
                  left: darkMode ? undefined : 2,
                  width: 16, height: 16, borderRadius: '50%',
                  background: '#fff',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                  transition: 'left 0.2s, right 0.2s',
                }}
              />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
function BellButton() {
  const { salawatNotif, setSalawatNotif, setNotificationPermission } = useAppStore();
  const [tooltip, setTooltip] = useState(false);

  const toggle = async () => {
    if (!salawatNotif) {
      const perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    setSalawatNotif(!salawatNotif);
    setTooltip(true);
    setTimeout(() => setTooltip(false), 2000);
  };

  return (
    <div className="relative">
      <button
        onClick={toggle}
        className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
        style={{
          background: salawatNotif ? 'var(--ic-gold-18)' : 'rgba(61,119,166,0.08)',
          color: salawatNotif ? 'var(--ic-gold)' : C.brownDark,
        }}
        title={salawatNotif ? 'إيقاف تذكير الصلاة على النبي' : 'تفعيل تذكير الصلاة على النبي كل ساعة'}
      >
        {salawatNotif ? <Bell size={18} /> : <BellOff size={18} />}
      </button>
      {salawatNotif && (
        <span
          className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full"
          style={{ background: 'var(--ic-gold)' }}
        />
      )}
      {tooltip && (
        <div
          className="absolute top-11 right-0 z-50 rounded-xl px-3 py-2 text-xs whitespace-nowrap"
          style={{
            background: C.navBg,
            color: '#fff',
            fontFamily: "'Cairo', sans-serif",
            boxShadow: '0 4px 16px rgba(0,0,0,0.25)',
          }}
        >
          {salawatNotif ? '🔔 سيتم التذكير كل ساعة' : '🔕 تم إيقاف التذكير'}
        </div>
      )}
    </div>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { salawatNotif } = useAppStore();
  useHourlySalawatNotif(salawatNotif);

  /* Surah reader has its own full-screen layout — hide global header/nav */
  const isQuranReader = location.startsWith('/quran/');

  const navItems = [
    { href: '/',         icon: Home,          label: 'الرئيسية' },
    { href: '/quran',    icon: BookOpen,       label: 'القرآن'   },
    { href: '/audio',    icon: Headphones,     label: 'الصوتيات' },
    { href: '/hadith',   icon: MessageCircle,  label: 'الحديث'   },
    { href: '/azkar',    icon: Heart,          label: 'الأذكار'  },
    { href: '/tasbeeh',  icon: Activity,       label: 'المسبحة'  },
    { href: '/prayer-times', icon: Sun,        label: 'الصلاة'   },
    { href: '/qibla',        icon: Navigation, label: 'القبلة'   },
  ];

  /* When in surah reader: render children full-screen with no chrome */
  if (isQuranReader) {
    return (
      <div
        className="flex flex-col h-[100dvh] transition-colors"
        dir="rtl"
        style={{ background: C.ivory, color: C.text }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className="flex flex-col h-[100dvh] transition-colors"
      dir="rtl"
      style={{ background: C.ivory, color: C.text }}
    >

      {/* ── Top Header ────────────────────────────────────────────────────── */}
      <header
        className="flex-shrink-0 h-16 flex items-center justify-between px-5 z-10 relative"
        style={{ background: C.ivory, borderBottom: `1px solid rgba(61,119,166,0.12)` }}
      >
        {/* Appearance dropdown + Bell — right side (first in RTL) */}
        <div className="flex items-center gap-1">
          <AppearanceDropdown />
          <BellButton />
        </div>

        {/* Logo — centered */}
        <div className="flex flex-col items-center gap-0.5">
          <svg width="24" height="22" viewBox="0 0 24 22" fill="none">
            <path d="M12 1 C10 4 7 5 7 8 L7 10 L17 10 L17 8 C17 5 14 4 12 1Z" fill={C.gold} />
            <rect x="5" y="10" width="14" height="9" rx="1" fill={C.gold} opacity="0.85"/>
            <path d="M5 19 L19 19 L20 22 L4 22Z" fill={C.brownDark} opacity="0.5"/>
            <rect x="10" y="13" width="4" height="6" rx="2" fill={C.ivory}/>
          </svg>
          <h1
            className="font-bold leading-none"
            style={{ fontFamily: "'Cairo', sans-serif", fontSize: 18, color: C.text, letterSpacing: '-0.3px' }}
          >
            HolyQuran
          </h1>
        </div>

        {/* Back button — left side (last in RTL); hidden on home page */}
        {location === '/' ? (
          <div className="w-9 h-9" />
        ) : (
          <Link
            href="/"
            className="w-9 h-9 flex items-center justify-center rounded-xl transition-colors"
            style={{ background: 'rgba(61,119,166,0.08)', color: C.brownDark }}
          >
            <ChevronLeft size={22} />
          </Link>
        )}
      </header>

      {/* ── Main content ──────────────────────────────────────────────────── */}
      <main className="flex-1 overflow-y-auto w-full max-w-2xl mx-auto pb-24 md:pb-0 relative">
        <div className="page-enter">
          {children}
        </div>
      </main>

      {/* ── Mobile bottom nav — dark pill style ───────────────────────────── */}
      <nav
        className="fixed bottom-4 left-4 right-4 z-20 md:hidden"
        style={{ maxWidth: 480, margin: '0 auto', left: 0, right: 0, bottom: 12 }}
      >
        <div
          className="flex items-center justify-around px-2 py-2.5 mx-4"
          style={{
            background: C.navBg,
            borderRadius: 28,
            boxShadow: '0 8px 32px rgba(28,58,86,0.35)',
          }}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              location === item.href ||
              (item.href !== '/' && location.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-center gap-0.5 flex-1 relative"
              >
                {isActive ? (
                  <div
                    className="flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-2xl"
                    style={{ background: C.gold }}
                  >
                    <Icon size={18} strokeWidth={2.2} style={{ color: '#fff' }} />
                    <span style={{ fontSize: 9, color: '#fff', fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>
                      {item.label}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center gap-0.5 px-2 py-1.5">
                    <Icon size={18} strokeWidth={1.6} style={{ color: 'rgba(255,255,255,0.65)' }} />
                    <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontFamily: "'Cairo', sans-serif" }}>
                      {item.label}
                    </span>
                  </div>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* ── Desktop sidebar ───────────────────────────────────────────────── */}
      <aside
        className="hidden md:flex flex-col fixed top-16 right-0 bottom-0 w-64 overflow-y-auto pt-4"
        style={{ background: C.card, borderLeft: `1px solid rgba(61,119,166,0.15)` }}
      >
        <div className="px-5 pb-3 mb-1">
          <GoldDivider />
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location === item.href ||
            (item.href !== '/' && location.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-5 py-3 transition-all"
              style={{
                background: isActive ? `var(--ic-gold-14)` : 'transparent',
                color: isActive ? C.gold : C.subtext,
                borderRight: isActive ? `3px solid ${C.gold}` : '3px solid transparent',
                fontWeight: isActive ? 700 : 400,
              }}
            >
              <Icon size={20} strokeWidth={isActive ? 2.5 : 1.8} />
              <span className="text-[15px]" style={{ fontFamily: "'Cairo', sans-serif" }}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </aside>
    </div>
  );
}
