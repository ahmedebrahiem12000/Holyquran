// prayer-times.tsx — مواقيت الصلاة · تصميم Skoon + أذان تلقائي
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { toHijri } from '@/lib/hijri';
import { useAppStore } from '@/lib/store';
import { RationaleDialog } from '@/components/rationale-dialog';
import { getCurrentPosition, GeoError } from '@/lib/geo';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  reschedulePrayerNotifications,
  createNotificationChannels,
} from '@/lib/notifications';

/* ── Design tokens ──────────────────────────────────────────────────────── */
const C = {
  bg:         'var(--ic-ivory)',
  cardBg:     'var(--ic-card)',
  brown:      'var(--ic-brown-mid)',
  brownDark:  'var(--ic-nav-bg)',
  gold:       'var(--ic-gold)',
  green:      'var(--ic-green)',
  greenLight: 'var(--ic-green-light)',
  greenText:  'var(--ic-green-text)',
  text:       'var(--ic-text)',
  subtext:    'var(--ic-subtext)',
  shadow:     'var(--ic-shadow)',
};

/* ── Adhan audio ────────────────────────────────────────────────────────── */
const ADHAN_URL = 'https://cdn.islamic.network/adhan/adhan-jaber.mp3';

/* ── Prayer definitions ─────────────────────────────────────────────────── */
const MAIN_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'] as const;
type PrayerKey = typeof MAIN_PRAYERS[number];

interface PrayerInfo { ar: string; en: string }
const PRAYER_INFO: Record<PrayerKey, PrayerInfo> = {
  Fajr:    { ar: 'الفجر',   en: 'Fajr'    },
  Dhuhr:   { ar: 'الظهر',  en: 'Dhuhr'   },
  Asr:     { ar: 'العصر',   en: 'Asr'     },
  Maghrib: { ar: 'المغرب', en: 'Maghrib' },
  Isha:    { ar: 'العشاء',  en: 'Isha'    },
};

/* ── SVG icons (line-art, 24×24) ─────────────────────────────────────────── */
function FajrIcon({ size = 22, color = '#5C3D1E' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <path d="M17 18a5 5 0 0 0-10 0" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="4.22" y1="6.22" x2="5.64" y2="7.64" />
      <line x1="2" y1="14" x2="4" y2="14" />
      <line x1="19.78" y1="6.22" x2="18.36" y2="7.64" />
      <line x1="22" y1="14" x2="20" y2="14" />
      <line x1="3" y1="19" x2="21" y2="19" />
    </svg>
  );
}
function DhuhrIcon({ size = 22, color = '#5C3D1E' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="12" y1="20" x2="12" y2="22" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}
function AsrIcon({ size = 22, color = '#5C3D1E' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="2" y1="12" x2="4" y2="12" />
      <line x1="20" y1="12" x2="22" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="3" y1="21" x2="21" y2="21" />
    </svg>
  );
}
function MaghribIcon({ size = 22, color = '#5C3D1E' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <path d="M17 18a5 5 0 0 0-10 0" />
      <line x1="12" y1="9" x2="12" y2="2" />
      <line x1="4.22" y1="10.22" x2="5.64" y2="11.64" />
      <line x1="2" y1="18" x2="4" y2="18" />
      <line x1="20" y1="18" x2="22" y2="18" />
      <line x1="19.78" y1="10.22" x2="18.36" y2="11.64" />
      <line x1="3" y1="22" x2="21" y2="22" />
    </svg>
  );
}
function IshaIcon({ size = 22, color = '#5C3D1E' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
      <line x1="18" y1="5" x2="19" y2="4" />
      <circle cx="20" cy="6" r="0.5" fill={color} />
    </svg>
  );
}

const PRAYER_ICONS: Record<PrayerKey, React.FC<{ size?: number; color?: string }>> = {
  Fajr: FajrIcon, Dhuhr: DhuhrIcon, Asr: AsrIcon, Maghrib: MaghribIcon, Isha: IshaIcon,
};

/* ── Toggle switch component ────────────────────────────────────────────── */
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!on)}
      className="relative flex-shrink-0 rounded-full transition-all duration-200"
      style={{ width: 42, height: 24, background: on ? C.gold : '#D5C9BB' }}
    >
      <span
        className="absolute top-1 rounded-full bg-white transition-all duration-200 shadow-sm"
        style={{ width: 16, height: 16, left: on ? 22 : 4 }}
      />
    </button>
  );
}

/* ── Helpers ────────────────────────────────────────────────────────────── */
function parseTime(t: string): number {
  const [h, m] = t.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatTime12(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12  = h % 12 || 12;
  return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${ampm}`;
}

function nowMinutes(): number {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

function countdownTo(targetTime: string): string {
  const now  = new Date();
  const [th, tm] = targetTime.split(':').map(Number);
  let diff = (th * 3600 + tm * 60) - (now.getHours() * 3600 + now.getMinutes() * 60 + now.getSeconds());
  if (diff < 0) diff += 86400;
  const h = Math.floor(diff / 3600);
  const m = Math.floor((diff % 3600) / 60);
  const s = diff % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getHijriLabel(): string {
  try {
    const h = toHijri(new Date());
    const HIJRI_MONTHS = [
      'محرم','صفر','ربيع الأول','ربيع الثاني',
      'جمادى الأولى','جمادى الآخرة','رجب','شعبان',
      'رمضان','شوال','ذو القعدة','ذو الحجة',
    ];
    return `${h.day} ${HIJRI_MONTHS[(h.month ?? 1) - 1]} ${h.year} هـ`;
  } catch {
    return '';
  }
}

/* ── Default alerts (all on) ────────────────────────────────────────────── */
function loadAlerts(): Record<PrayerKey, boolean> {
  try {
    const stored = localStorage.getItem('prayerAlerts');
    if (stored) return JSON.parse(stored);
  } catch {}
  return { Fajr: true, Dhuhr: true, Asr: true, Maghrib: true, Isha: true };
}

/* ═══════════════════════════════════════════════════════════════════════════
   Main component
   ═══════════════════════════════════════════════════════════════════════════ */
export default function PrayerTimes() {
  const { userLocation, setUserLocation } = useAppStore();
  const [times,       setTimes]       = useState<Record<string, string> | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState<string | null>(null);
  const [city,        setCity]        = useState('');
  const [nextPrayer,  setNextPrayer]  = useState<PrayerKey>('Fajr');
  const [countdown,   setCountdown]   = useState('');
  const [alerts,      setAlerts]      = useState<Record<PrayerKey, boolean>>(loadAlerts);
  const [adhanActive, setAdhanActive] = useState(false);
  const [hijriDate]                   = useState(getHijriLabel);
  /* rationale / permission flow */
  const [showLocRationale,   setShowLocRationale]   = useState(false);
  const [showNotifRationale, setShowNotifRationale] = useState(false);
  const [pendingAlert, setPendingAlert] = useState<{ key: PrayerKey; val: boolean } | null>(null);

  const audioRef   = useRef<HTMLAudioElement | null>(null);
  const firedRef   = useRef<Set<string>>(new Set());

  /* ── Fetch prayer times ─────────────────────────────────────────────── */
  const fetchTimes = useCallback(async (lat: number, lng: number) => {
    setLoading(true); setError(null);
    try {
      const today = new Date();
      const date  = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
      const res   = await fetch(
        `https://api.aladhan.com/v1/timings/${date}?latitude=${lat}&longitude=${lng}&method=4`
      );
      const data  = await res.json();
      if (data.code === 200) {
        setTimes(data.data.timings);
        setCity(data.data.meta?.timezone?.split('/')[1]?.replace('_', ' ') || '');
      } else {
        setError('فشل في جلب مواقيت الصلاة');
      }
    } catch {
      setError('خطأ في الاتصال بخدمة مواقيت الصلاة');
    } finally {
      setLoading(false);
    }
  }, []);

  /* ── Geolocation — show Arabic rationale before the OS prompt ─────────── */
  useEffect(() => {
    if (userLocation) {
      fetchTimes(userLocation.lat, userLocation.lng);
      return;
    }
    // No cached position yet — stop spinner and show rationale
    setLoading(false);
    setShowLocRationale(true);
  }, [fetchTimes, userLocation]);

  const handleLocAllow = useCallback(async () => {
    setShowLocRationale(false);
    setLoading(true);
    try {
      const pos = await getCurrentPosition();
      setUserLocation(pos);
      fetchTimes(pos.lat, pos.lng);
    } catch (e) {
      setError(e instanceof GeoError ? e.message : 'تعذر تحديد موقعك. حاول مجدداً.');
      setLoading(false);
    }
  }, [fetchTimes, setUserLocation]);

  /* ── Reschedule native push notifications whenever times/alerts change ── */
  useEffect(() => {
    if (!times) return;
    createNotificationChannels().catch(() => {});
    reschedulePrayerNotifications(times, alerts).catch(() => {});
  }, [times, alerts]);

  /* ── Next prayer + countdown (every second) ─────────────────────────── */
  useEffect(() => {
    if (!times) return;
    const tick = () => {
      const now = nowMinutes();
      let next: PrayerKey = 'Fajr';
      for (const p of MAIN_PRAYERS) {
        if (parseTime(times[p]) > now) { next = p; break; }
      }
      setNextPrayer(next);
      setCountdown(countdownTo(times[next]));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [times]);

  /* ── Adhan — fire when prayer time arrives ──────────────────────────── */
  useEffect(() => {
    if (!times) return;
    const check = () => {
      const now = new Date();
      const key = `${now.toDateString()}`;
      for (const p of MAIN_PRAYERS) {
        const [ph, pm] = times[p].split(':').map(Number);
        const fireKey  = `${key}_${p}`;
        if (
          now.getHours()   === ph &&
          now.getMinutes() === pm &&
          now.getSeconds() < 5 &&
          alerts[p] &&
          !firedRef.current.has(fireKey)
        ) {
          firedRef.current.add(fireKey);
          playAdhan();
        }
      }
    };
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [times, alerts]);

  // Cleanup audio on unmount to avoid memory leaks
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
        audioRef.current = null;
      }
    };
  }, []);

  const playAdhan = () => {
    if (!audioRef.current) {
      const audio = new Audio(ADHAN_URL);
      const onEnded = () => setAdhanActive(false);
      audio.addEventListener('ended', onEnded);
      audioRef.current = audio;
    }
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => setAdhanActive(false));
    setAdhanActive(true);
  };

  const stopAdhan = () => {
    audioRef.current?.pause();
    if (audioRef.current) audioRef.current.currentTime = 0;
    setAdhanActive(false);
  };

  const toggleAlert = (p: PrayerKey, v: boolean) => {
    const next = { ...alerts, [p]: v };
    setAlerts(next);
    try { localStorage.setItem('prayerAlerts', JSON.stringify(next)); } catch {}
  };

  /** Checks notification permission (Android 13+ POST_NOTIFICATIONS) before
   *  enabling an alert. Shows Arabic rationale + OS dialog if not yet granted. */
  const handleAlertToggle = useCallback(async (p: PrayerKey, v: boolean) => {
    if (v) {
      const perm = await checkNotificationPermission();
      if (perm !== 'granted') {
        setPendingAlert({ key: p, val: v });
        setShowNotifRationale(true);
        return;
      }
    }
    toggleAlert(p, v);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNotifAllow = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setShowNotifRationale(false);
    if (perm === 'granted' && pendingAlert) {
      toggleAlert(pendingAlert.key, pendingAlert.val);
    }
    setPendingAlert(null);
  }, [pendingAlert]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Loading / Error states ─────────────────────────────────────────── */
  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4" style={{ background: C.bg }}>
      <div className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin"
        style={{ borderColor: `var(--ic-gold-40)`, borderTopColor: C.gold }} />
      <p style={{ color: C.subtext, fontFamily: "'Cairo', sans-serif" }}>جاري تحديد موقعك…</p>
    </div>
  );

  /* ── Location rationale (shown before first OS permission prompt) ────── */
  if (showLocRationale) return (
    <div className="h-screen" style={{ background: C.bg }}>
      <RationaleDialog
        open
        icon="📍"
        title="تحديد الموقع الجغرافي"
        description="يحتاج التطبيق إلى موقعك الجغرافي لعرض مواقيت الصلاة الدقيقة لمدينتك وحساب اتجاه القبلة. لا يتم مشاركة موقعك مع أي طرف ثالث."
        onAllow={handleLocAllow}
        onDeny={() => {
          setShowLocRationale(false);
          setError('يرجى تفعيل خدمة تحديد الموقع لعرض مواقيت الصلاة الدقيقة');
        }}
      />
    </div>
  );

  if (error) return (
    <div className="h-screen flex flex-col items-center justify-center gap-4 px-6 text-center"
      style={{ background: C.bg, fontFamily: "'Cairo', sans-serif" }}>
      <div className="w-16 h-16 rounded-full flex items-center justify-center text-3xl"
        style={{ background: `var(--ic-gold-20)` }}>🕌</div>
      <p style={{ color: C.text, fontSize: 15 }}>{error}</p>
      <button onClick={() => window.location.reload()}
        className="px-6 py-2.5 rounded-xl font-bold"
        style={{ background: C.gold, color: '#fff', fontSize: 14 }}>
        حاول مجدداً
      </button>
    </div>
  );

  const nextTime = times?.[nextPrayer] ?? '';

  /* ── Full UI ─────────────────────────────────────────────────────────── */
  return (
    <div style={{ background: C.bg, minHeight: '100vh', fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Adhan banner (floating) ───────────────────────────────────── */}
      {adhanActive && (
        <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 shadow-lg"
          style={{ background: C.green, color: '#fff' }}>
          <div className="flex items-center gap-3">
            <span className="text-xl animate-pulse">🔔</span>
            <div>
              <p className="font-bold text-sm">وقت صلاة {PRAYER_INFO[nextPrayer].ar}</p>
              <p className="text-xs opacity-80">يُعزف الأذان الآن</p>
            </div>
          </div>
          <button onClick={stopAdhan}
            className="px-3 py-1 rounded-lg text-xs font-bold bg-white/20 hover:bg-white/30 transition-all">
            إيقاف
          </button>
        </div>
      )}

      {/* ── Hero image section ────────────────────────────────────────── */}
      <div className="relative overflow-hidden" style={{ height: 220 }}>
        <img
          src="/assets/bg_mosque_day.png"
          alt="mosque"
          className="w-full h-full object-cover"
          style={{ objectPosition: 'center 30%' }}
        />
        {/* Gradient overlay */}
        <div className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, rgba(28,58,86,0.3) 0%, rgba(28,58,86,0.65) 100%)' }} />

        {/* Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 px-5 pb-4">
          <h1 className="font-bold text-white" style={{ fontSize: 30, fontFamily: "'Amiri', serif" }}>
            مواقيت الصلاة
          </h1>
          {hijriDate && (
            <p className="text-white/80 text-sm mt-0.5" style={{ fontFamily: "'Cairo', sans-serif" }}>
              {hijriDate}
            </p>
          )}
          {city && (
            <p className="text-white/65 text-xs mt-0.5">📍 {city}</p>
          )}
          <div className="mt-2 h-0.5 w-10 rounded-full" style={{ background: C.gold }} />
        </div>
      </div>

      {/* ── Content area ─────────────────────────────────────────────── */}
      <div className="px-4 pt-4 pb-28 space-y-3">

        {/* ── Next Prayer card ──────────────────────────────────────── */}
        {times && (
          <div className="rounded-2xl p-4 flex items-center gap-4"
            style={{ background: C.greenLight, border: `1.5px solid var(--ic-green-30)`, boxShadow: `0 2px 16px var(--ic-green-15)` }}>
            {/* Icon circle */}
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
              style={{ background: C.green }}>
              {React.createElement(PRAYER_ICONS[nextPrayer], { size: 26, color: '#fff' })}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold mb-0.5" style={{ color: C.green }}>الصلاة القادمة</p>
              <p className="font-bold" style={{ fontSize: 20, color: C.greenText, fontFamily: "'Amiri', serif" }}>
                {PRAYER_INFO[nextPrayer].ar}
              </p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="text-xs px-2 py-0.5 rounded-full font-mono font-bold"
                  style={{ background: `var(--ic-green-20)`, color: C.green }}>
                  ⏱ {countdown}
                </span>
                <span className="text-xs" style={{ color: C.subtext }}>متبقي</span>
              </div>
            </div>

            {/* Time + alert */}
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
              <p className="font-bold font-mono" style={{ fontSize: 17, color: C.greenText }}>
                {formatTime12(nextTime)}
              </p>
              <div className="flex items-center gap-1.5">
                <span className="text-xs" style={{ color: C.subtext }}>تنبيه</span>
                <Toggle on={alerts[nextPrayer]} onChange={v => handleAlertToggle(nextPrayer, v)} />
              </div>
            </div>
          </div>
        )}

        {/* ── Prayer list ───────────────────────────────────────────── */}
        {MAIN_PRAYERS.filter(p => p !== nextPrayer).map(prayer => {
          const time = times?.[prayer] ?? '';
          const Icon = PRAYER_ICONS[prayer];
          return (
            <div key={prayer}
              className="flex items-center gap-4 px-4 py-3.5 rounded-2xl"
              style={{ background: C.cardBg, boxShadow: `0 1px 8px ${C.shadow}` }}>
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                style={{ background: `var(--ic-gold-12)` }}>
                <Icon size={22} color={C.gold} />
              </div>

              {/* Name */}
              <div className="flex-1">
                <p className="font-bold" style={{ fontSize: 16, color: C.text, fontFamily: "'Amiri', serif" }}>
                  {PRAYER_INFO[prayer].ar}
                </p>
                <p className="text-xs" style={{ color: C.subtext }}>{PRAYER_INFO[prayer].en}</p>
              </div>

              {/* Time + toggle */}
              <div className="flex flex-col items-end gap-1.5">
                <p className="font-bold font-mono" style={{ fontSize: 15, color: C.brown }}>
                  {formatTime12(time)}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px]" style={{ color: C.subtext }}>تنبيه</span>
                  <Toggle on={alerts[prayer]} onChange={v => handleAlertToggle(prayer, v)} />
                </div>
              </div>
            </div>
          );
        })}

        {/* ── Adhan test button ─────────────────────────────────────── */}
        <div className="pt-2 flex justify-center">
          <button
            onClick={adhanActive ? stopAdhan : playAdhan}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold transition-all active:scale-95"
            style={{
              background: adhanActive ? C.brown : `var(--ic-gold-18)`,
              color:      adhanActive ? '#fff'   : C.gold,
              fontSize: 13,
            }}
          >
            <span>{adhanActive ? '🔇' : '🔔'}</span>
            {adhanActive ? 'إيقاف الأذان' : 'استماع للأذان'}
          </button>
        </div>

      </div>

      {/* ── Notification permission rationale (overlay) ──────────────── */}
      <RationaleDialog
        open={showNotifRationale}
        icon="🔔"
        title="تفعيل إشعارات الصلاة"
        description="يحتاج التطبيق إلى إذن الإشعارات لتذكيرك بمواقيت الصلاة الخمس في أوقاتها. يمكنك التحكم في كل صلاة بشكل منفصل من هذه الصفحة."
        allowLabel="تفعيل الإشعارات"
        onAllow={handleNotifAllow}
        onDeny={() => { setShowNotifRationale(false); setPendingAlert(null); }}
      />
    </div>
  );
}
