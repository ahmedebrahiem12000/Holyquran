// qibla.tsx — صفحة القبلة مع بوصلة حقيقية
// تستخدم GPS لتحديد الموقع وحساسات الجهاز لتحديد اتجاه القبلة

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { MapPin, Loader2, AlertCircle, RefreshCw, Navigation } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { RationaleDialog } from '@/components/rationale-dialog';
import { getCurrentPosition, GeoError } from '@/lib/geo';

/* ── Design tokens ─────────────────────────────────────────────────────── */
const M = {
  headerBg:  'var(--ic-nav-bg)',
  headerText:'var(--ic-brown-dark)',
  gold:      'var(--ic-gold)',
  goldLight: 'var(--ic-gold-light)',
  ivory:     'var(--ic-ivory)',
  text:      'var(--ic-text)',
  subtext:   'var(--ic-subtext)',
  frameDark: 'var(--ic-nav-bg)',
  card:      'var(--ic-card)',
};

/* ── Kaaba coordinates ─────────────────────────────────────────────────── */
const KAABA = { lat: 21.4225, lng: 39.8262 };

/* ── Calculate Qibla bearing from user location ────────────────────────── */
function calcQibla(userLat: number, userLng: number): number {
  const φ1 = (userLat * Math.PI) / 180;
  const φ2 = (KAABA.lat * Math.PI) / 180;
  const Δλ = ((KAABA.lng - userLng) * Math.PI) / 180;

  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x =
    Math.cos(φ1) * Math.sin(φ2) -
    Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);

  const θ = Math.atan2(y, x);
  return ((θ * 180) / Math.PI + 360) % 360;
}

/* ── Distance to Kaaba (km) ────────────────────────────────────────────── */
function calcDistance(lat: number, lng: number): number {
  const R = 6371;
  const φ1 = (lat * Math.PI) / 180;
  const φ2 = (KAABA.lat * Math.PI) / 180;
  const Δφ = ((KAABA.lat - lat) * Math.PI) / 180;
  const Δλ = ((KAABA.lng - lng) * Math.PI) / 180;
  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/* ── Compass SVG ───────────────────────────────────────────────────────── */
function CompassRose({ rotation }: { rotation: number }) {
  return (
    <svg viewBox="0 0 200 200" width="100%" height="100%">
      {/* Outer ring */}
      <circle cx="100" cy="100" r="96" fill="none" stroke={M.gold} strokeWidth="2" opacity="0.4" />
      <circle cx="100" cy="100" r="90" fill="none" stroke={M.gold} strokeWidth="0.5" opacity="0.3" />

      {/* Degree ticks */}
      {Array.from({ length: 72 }, (_, i) => {
        const angle = (i * 5 * Math.PI) / 180;
        const isMajor = i % 6 === 0;
        const r1 = isMajor ? 82 : 86;
        const r2 = 90;
        const x1 = 100 + r1 * Math.sin(angle);
        const y1 = 100 - r1 * Math.cos(angle);
        const x2 = 100 + r2 * Math.sin(angle);
        const y2 = 100 - r2 * Math.cos(angle);
        return (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
            stroke={M.gold} strokeWidth={isMajor ? 1.5 : 0.8} opacity={isMajor ? 0.7 : 0.3} />
        );
      })}

      {/* Cardinal letters */}
      {[
        { label: 'N', angle: 0 },
        { label: 'E', angle: 90 },
        { label: 'S', angle: 180 },
        { label: 'W', angle: 270 },
      ].map(({ label, angle }) => {
        const rad = (angle * Math.PI) / 180;
        const r = 74;
        const x = 100 + r * Math.sin(rad);
        const y = 100 - r * Math.cos(rad);
        return (
          <text key={label} x={x} y={y + 4} textAnchor="middle"
            fontSize="11" fontWeight="bold" fill={label === 'N' ? '#E53935' : M.gold}
            style={{ fontFamily: 'sans-serif' }}>
            {label}
          </text>
        );
      })}

      {/* Inner circle */}
      <circle cx="100" cy="100" r="60" fill="rgba(28,58,86,0.05)" stroke={M.gold} strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

/* ── Qibla needle ──────────────────────────────────────────────────────── */
function QiblaNeedle({ qiblaAngle, compassHeading }: { qiblaAngle: number; compassHeading: number }) {
  // Needle points toward Qibla relative to current device heading
  const relativeAngle = qiblaAngle - compassHeading;

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{ transform: `rotate(${relativeAngle}deg)`, transition: 'transform 0.3s ease-out' }}
    >
      {/* Kaaba icon at tip */}
      <div className="absolute" style={{ top: '8%', left: '50%', transform: 'translateX(-50%)' }}>
        <div className="flex flex-col items-center">
          {/* Kaaba SVG */}
          <svg width="28" height="28" viewBox="0 0 28 28">
            <rect x="4" y="8" width="20" height="16" rx="1" fill="#1A1A1A" />
            <rect x="4" y="8" width="20" height="5" rx="1" fill={M.gold} opacity="0.9" />
            <rect x="10" y="16" width="8" height="8" rx="1" fill={M.gold} opacity="0.6" />
            <line x1="4" y1="13" x2="24" y2="13" stroke={M.goldLight} strokeWidth="0.5" opacity="0.5" />
          </svg>
          <div style={{ width: 2, height: 30, background: `linear-gradient(to bottom, ${M.gold}, transparent)` }} />
        </div>
      </div>

      {/* Needle body */}
      <svg width="20" height="80" viewBox="0 0 20 80" style={{ position: 'absolute' }}>
        <polygon points="10,5 16,40 10,35 4,40" fill={M.gold} opacity="0.9" />
        <polygon points="10,75 16,40 10,45 4,40" fill={M.frameDark} opacity="0.6" />
        <circle cx="10" cy="40" r="5" fill={M.gold} />
        <circle cx="10" cy="40" r="2" fill={M.ivory} />
      </svg>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN QIBLA PAGE
   ══════════════════════════════════════════════════════════════════════════ */
export default function QiblaPage() {
  const { userLocation: cachedLocation, setUserLocation } = useAppStore();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [compassHeading, setCompassHeading] = useState(0);
  const [distance, setDistance] = useState<number | null>(null);
  const [cityName, setCityName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [calibrating, setCalibrating] = useState(false);
  const [isAligned, setIsAligned] = useState(false);
  const [needsIosTap, setNeedsIosTap] = useState(false);
  const [showLocRationale, setShowLocRationale] = useState(false);

  /* ── Apply location coords (shared logic) ────────────────────────────── */
  const applyCoords = useCallback(async (latitude: number, longitude: number) => {
    setLocation({ lat: latitude, lng: longitude });
    setQiblaAngle(calcQibla(latitude, longitude));
    setDistance(Math.round(calcDistance(latitude, longitude)));
    setLoading(false);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
      );
      const data = await res.json();
      const city = data.address?.city || data.address?.town || data.address?.village || data.address?.county || '';
      const country = data.address?.country || '';
      setCityName(city ? `${city}، ${country}` : country);
    } catch { setCityName(''); }
  }, []);

  /* ── Get user location (via Capacitor on native, browser API on web) ─── */
  const getLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const pos = await getCurrentPosition();
      setUserLocation({ lat: pos.lat, lng: pos.lng });
      applyCoords(pos.lat, pos.lng);
    } catch (e) {
      if (e instanceof GeoError && e.code === 'PERMISSION_DENIED') {
        setPermissionDenied(true);
      }
      setError(e instanceof GeoError ? e.message : 'تعذر تحديد موقعك. حاول مجدداً.');
      setLoading(false);
    }
  }, [applyCoords, setUserLocation]);

  /* Use cached location immediately; for first request show Arabic rationale */
  useEffect(() => {
    if (cachedLocation) {
      applyCoords(cachedLocation.lat, cachedLocation.lng);
    } else {
      // No cached position — show rationale before triggering OS permission
      setLoading(false);
      setShowLocRationale(true);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Device orientation (compass) ────────────────────────────────────── */
  const orientationHandler = useRef<((e: DeviceOrientationEvent) => void) | null>(null);

  const attachOrientationListener = useCallback(() => {
    if (orientationHandler.current) return; // already attached
    const handler = (e: DeviceOrientationEvent) => {
      let heading = 0;
      if ((e as any).webkitCompassHeading !== undefined) {
        heading = (e as any).webkitCompassHeading;
      } else if (e.alpha !== null) {
        heading = 360 - e.alpha;
      }
      setCompassHeading(heading);
    };
    orientationHandler.current = handler;
    try { window.addEventListener('deviceorientationabsolute', handler as any, true); } catch { /* ok */ }
    try { window.addEventListener('deviceorientation', handler as any, true); } catch { /* ok */ }
    setNeedsIosTap(false);
  }, []);

  useEffect(() => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      // iOS 13+ — show tap overlay so user can grant permission
      setNeedsIosTap(true);
    } else {
      attachOrientationListener();
    }
    return () => {
      const h = orientationHandler.current;
      if (h) {
        try { window.removeEventListener('deviceorientationabsolute', h as any, true); } catch { /* ok */ }
        try { window.removeEventListener('deviceorientation', h as any, true); } catch { /* ok */ }
      }
    };
  }, [attachOrientationListener]);

  /* ── Request iOS orientation permission (must come from user gesture) ── */
  const requestOrientationPermission = useCallback(async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const perm = await (DeviceOrientationEvent as any).requestPermission();
        if (perm === 'granted') attachOrientationListener();
      } catch { /* denied or unavailable */ }
    }
    setNeedsIosTap(false);
  }, [attachOrientationListener]);

  /* ── Check alignment ─────────────────────────────────────────────────── */
  useEffect(() => {
    if (qiblaAngle === null) return;
    const diff = Math.abs(((qiblaAngle - compassHeading + 540) % 360) - 180);
    setIsAligned(diff < 5);
  }, [qiblaAngle, compassHeading]);

  /* ── Calibration animation ───────────────────────────────────────────── */
  const handleCalibrate = () => {
    setCalibrating(true);
    setTimeout(() => setCalibrating(false), 2000);
  };

  /* ── Arabic rationale before first location request ────────────────── */
  if (showLocRationale) {
    return (
      <div dir="rtl" className="h-screen" style={{ background: M.ivory }}>
        <RationaleDialog
          open
          icon="🕋"
          title="تحديد الموقع الجغرافي"
          description="يحتاج التطبيق إلى موقعك الجغرافي لحساب اتجاه القبلة (الكعبة المشرفة) ومسافتها بدقة. لا يُشارَك موقعك مع أي طرف ثالث."
          onAllow={() => { setShowLocRationale(false); getLocation(); }}
          onDeny={() => {
            setShowLocRationale(false);
            setError('يرجى تفعيل خدمة تحديد الموقع لحساب اتجاه القبلة');
          }}
        />
      </div>
    );
  }

  /* ── Loading state ───────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div dir="rtl" className="h-screen flex items-center justify-center" style={{ background: M.ivory }}>
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin mx-auto mb-4" style={{ color: M.gold }} />
          <p style={{ color: M.text }}>جاري تحديد موقعك...</p>
        </div>
      </div>
    );
  }

  /* ── Error state ─────────────────────────────────────────────────────── */
  if (error) {
    return (
      <div dir="rtl" className="h-screen flex items-center justify-center px-6" style={{ background: M.ivory }}>
        <div className="text-center">
          <AlertCircle className="w-14 h-14 mx-auto mb-4" style={{ color: M.gold }} />
          <p className="mb-4 text-sm leading-relaxed" style={{ color: M.text }}>{error}</p>
          <button onClick={getLocation}
            className="px-6 py-3 rounded-xl font-bold text-white transition-all active:scale-95"
            style={{ background: M.gold }}>
            حاول مجدداً
          </button>
        </div>
      </div>
    );
  }

  const relativeAngle = qiblaAngle !== null ? ((qiblaAngle - compassHeading + 360) % 360) : 0;
  const cardinalDir = (angle: number) => {
    const dirs = ['شمال', 'شمال شرق', 'شرق', 'جنوب شرق', 'جنوب', 'جنوب غرب', 'غرب', 'شمال غرب'];
    return dirs[Math.round(angle / 45) % 8];
  };

  return (
    <div dir="rtl" style={{ background: M.ivory, minHeight: '100vh', fontFamily: "'Cairo', sans-serif", position: 'relative' }}>

      {/* ── iOS tap-to-activate overlay ─────────────────────────────────── */}
      {needsIosTap && (
        <div
          onClick={requestOrientationPermission}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4"
          style={{ background: 'rgba(0,0,0,0.72)', cursor: 'pointer' }}
        >
          <div className="text-5xl animate-bounce">🧭</div>
          <p className="text-white text-xl font-bold">اضغط لتشغيل البوصلة</p>
          <p className="text-white/60 text-sm">يحتاج iOS إلى إذنك لاستخدام البوصلة</p>
        </div>
      )}

      {/* ── Header ──────────────────────────────────────────────────────── */}
      <div className="px-5 pt-5 pb-4" style={{ background: M.headerBg, color: M.headerText }}>
        <h1 className="font-bold text-2xl mb-1">اتجاه القبلة 🕋</h1>
        {cityName && (
          <div className="flex items-center gap-1.5 text-sm opacity-70">
            <MapPin size={14} />
            <span>{cityName}</span>
          </div>
        )}
      </div>

      {/* ── Aligned banner ──────────────────────────────────────────────── */}
      {isAligned && (
        <div className="mx-4 mt-3 py-3 px-4 rounded-xl text-center font-bold text-white animate-pulse"
          style={{ background: '#2E7D32' }}>
          ✅ أنت تواجه القبلة الآن
        </div>
      )}

      {/* ── Compass ─────────────────────────────────────────────────────── */}
      <div className="flex flex-col items-center px-6 py-4">
        <div className="relative" style={{ width: 280, height: 280 }}>
          {/* Compass rose — rotates with device heading */}
          <div
            className="absolute inset-0"
            style={{
              transform: `rotate(${-compassHeading}deg)`,
              transition: 'transform 0.2s ease-out',
            }}
          >
            <CompassRose rotation={-compassHeading} />
          </div>

          {/* Qibla needle — always points to Qibla */}
          {qiblaAngle !== null && (
            <QiblaNeedle qiblaAngle={qiblaAngle} compassHeading={compassHeading} />
          )}

          {/* Center dot */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-4 h-4 rounded-full border-2" style={{ background: M.gold, borderColor: M.ivory }} />
          </div>
        </div>

        {/* Qibla angle display */}
        {qiblaAngle !== null && (
          <div className="mt-3 text-center">
            <p className="text-4xl font-bold" style={{ color: M.gold }}>
              {Math.round(relativeAngle)}°
            </p>
            <p className="text-sm mt-1" style={{ color: M.subtext }}>
              {cardinalDir(relativeAngle)} — اتجاه القبلة
            </p>
          </div>
        )}
      </div>

      {/* ── Info cards ──────────────────────────────────────────────────── */}
      <div className="px-4 grid grid-cols-2 gap-3 mb-4">
        <div className="p-4 rounded-2xl text-center" style={{ background: M.card, border: `1px solid var(--ic-gold-25)` }}>
          <p className="text-xs mb-1" style={{ color: M.subtext }}>المسافة إلى مكة</p>
          <p className="text-xl font-bold" style={{ color: M.text }}>
            {distance?.toLocaleString('ar-SA')} كم
          </p>
        </div>
        <div className="p-4 rounded-2xl text-center" style={{ background: M.card, border: `1px solid var(--ic-gold-25)` }}>
          <p className="text-xs mb-1" style={{ color: M.subtext }}>اتجاه القبلة الحقيقي</p>
          <p className="text-xl font-bold" style={{ color: M.text }}>
            {qiblaAngle !== null ? `${Math.round(qiblaAngle)}°` : '—'}
          </p>
        </div>
        <div className="p-4 rounded-2xl text-center" style={{ background: M.card, border: `1px solid var(--ic-gold-25)` }}>
          <p className="text-xs mb-1" style={{ color: M.subtext }}>اتجاه الجهاز الحالي</p>
          <p className="text-xl font-bold" style={{ color: M.text }}>
            {Math.round(compassHeading)}°
          </p>
        </div>
        <div className="p-4 rounded-2xl text-center" style={{ background: M.card, border: `1px solid var(--ic-gold-25)` }}>
          <p className="text-xs mb-1" style={{ color: M.subtext }}>الحالة</p>
          <p className="text-sm font-bold" style={{ color: isAligned ? '#2E7D32' : M.gold }}>
            {isAligned ? '✅ محاذٍ' : '🧭 ابحث'}
          </p>
        </div>
      </div>

      {/* ── Action buttons ──────────────────────────────────────────────── */}
      <div className="px-4 flex gap-3 pb-4">
        <button onClick={getLocation}
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all active:scale-95"
          style={{ background: M.gold, color: '#fff' }}>
          <RefreshCw size={16} />
          تحديث الموقع
        </button>
      </div>

      {/* ── Calibration tip ─────────────────────────────────────────────── */}
      <div className="mx-4 mb-6 p-3 rounded-xl" style={{ background: `var(--ic-gold-15)` }}>
        <p className="text-xs text-center leading-relaxed" style={{ color: M.frameDark }}>
          💡 لمعايرة البوصلة: حرّك جهازك في شكل رقم 8 في الهواء عدة مرات
        </p>
      </div>
    </div>
  );
}
