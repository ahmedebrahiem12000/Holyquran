import React, { useState, useRef, useCallback } from 'react';
import { tasbeehPhrases } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { toArabicNumerals } from '@/lib/hijri';

function useTasbeehSound() {
  const ctxRef = useRef<AudioContext | null>(null);

  const play = useCallback((isDone: boolean) => {
    try {
      if (!ctxRef.current) {
        ctxRef.current = new AudioContext();
      }
      const ctx = ctxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isDone) {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1100, ctx.currentTime + 0.12);
        gain.gain.setValueAtTime(0.18, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.35);
      } else {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(660, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.10, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.15);
      }
    } catch {
    }
  }, []);

  return play;
}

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

export default function Tasbeeh() {
  const { tasbeehCounts, setTasbeehCount } = useAppStore();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [soundOn, setSoundOn] = useState(true);
  const playSound = useTasbeehSound();

  const currentPhrase = tasbeehPhrases[currentIndex];
  const count = tasbeehCounts[currentPhrase.id] || 0;

  const handleTap = () => {
    const newCount = count + 1;
    const willBeDone = newCount >= currentPhrase.target;
    setTasbeehCount(currentPhrase.id, newCount);
    if (soundOn) playSound(willBeDone);
    if (window.navigator?.vibrate) window.navigator.vibrate(willBeDone ? [40, 30, 40] : 40);
    const btn = document.getElementById('tap-button');
    if (btn) {
      btn.style.transform = 'scale(0.93)';
      setTimeout(() => { btn.style.transform = 'scale(1)'; }, 120);
    }
  };

  const handleReset = () => setTasbeehCount(currentPhrase.id, 0);
  const next = () => setCurrentIndex(p => (p + 1) % tasbeehPhrases.length);
  const prev = () => setCurrentIndex(p => (p - 1 + tasbeehPhrases.length) % tasbeehPhrases.length);

  // Swipe handling
  const swipeStartX = useRef<number | null>(null);
  const swipeStartY = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    swipeStartX.current = e.touches[0].clientX;
    swipeStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartX.current === null || swipeStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - swipeStartX.current;
    const dy = e.changedTouches[0].clientY - swipeStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      dx > 0 ? next() : prev();
    }
    swipeStartX.current = null;
    swipeStartY.current = null;
  };
  // Mouse drag for desktop
  const mouseStartX = useRef<number | null>(null);
  const onMouseDown = (e: React.MouseEvent) => { mouseStartX.current = e.clientX; };
  const onMouseUp = (e: React.MouseEvent) => {
    if (mouseStartX.current === null) return;
    const dx = e.clientX - mouseStartX.current;
    if (Math.abs(dx) > 50) dx > 0 ? next() : prev();
    mouseStartX.current = null;
  };

  const progress = Math.min(100, (count / currentPhrase.target) * 100);
  const r = 90;
  const circ = 2 * Math.PI * r;
  const offset = circ - (circ * progress) / 100;
  const isDone = count >= currentPhrase.target;

  return (
    <div
      dir="rtl"
      className="min-h-screen flex flex-col items-center justify-center px-4 py-8"
      style={{ background: C.ivory, fontFamily: "'Cairo', sans-serif" }}
    >

      {/* ── Card ─────────────────────────────────────────────────────────── */}
      <div
        className="w-full max-w-sm flex flex-col items-center relative overflow-hidden select-none"
        style={{
          background: C.card,
          borderRadius: 32,
          padding: '32px 24px',
          boxShadow: `0 8px 40px ${C.shadowLg}`,
          cursor: 'grab',
          touchAction: 'pan-y',
        }}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onMouseDown={onMouseDown}
        onMouseUp={onMouseUp}
      >
        {/* Islamic pattern decoration */}
        <div
          className="absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none"
          style={{
            backgroundImage: `url(/assets/bg_islamic_pattern.png)`,
            backgroundSize: 'cover',
          }}
        />

        {/* Navigation */}
        <div className="w-full flex items-center justify-center gap-3 mb-6 z-10">
          <div
            className="px-4 py-1.5 rounded-xl text-xs font-bold"
            style={{ background: `var(--ic-gold-14)`, color: C.gold }}
          >
            {toArabicNumerals(currentIndex + 1)} / {toArabicNumerals(tasbeehPhrases.length)}
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); setSoundOn(v => !v); }}
            className="w-8 h-8 flex items-center justify-center rounded-xl transition-colors"
            style={{ background: soundOn ? `var(--ic-gold-18)` : C.ivoryDark, color: soundOn ? C.gold : C.subtext }}
            title={soundOn ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {soundOn ? <Volume2 size={15} /> : <VolumeX size={15} />}
          </button>
        </div>
        {/* Swipe hint */}
        <p className="text-xs mb-2 z-10" style={{ color: C.subtext, opacity: 0.6 }}>← اسحب للتنقل →</p>

        {/* Phrase text */}
        <h2
          className="font-serif text-center font-bold mb-8 z-10"
          style={{ fontSize: 28, color: C.text, lineHeight: 1.7, minHeight: 80, display: 'flex', alignItems: 'center' }}
        >
          {currentPhrase.text}
        </h2>

        {/* Circular tap button */}
        <div className="relative mb-8 z-10" style={{ width: 220, height: 220 }}>
          <svg width={220} height={220} viewBox="0 0 220 220" style={{ transform: 'rotate(-90deg)' }}>
            {/* Track */}
            <circle cx={110} cy={110} r={r} fill="none" stroke={C.ivoryDark} strokeWidth={10} />
            {/* Progress */}
            <circle
              cx={110} cy={110} r={r}
              fill="none"
              stroke={isDone ? C.gold : C.brownDark}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={offset}
              style={{ transition: 'stroke-dashoffset 0.3s ease, stroke 0.3s ease' }}
            />
          </svg>

          <button
            id="tap-button"
            onClick={handleTap}
            className="absolute flex flex-col items-center justify-center rounded-full"
            style={{
              inset: 14,
              background: isDone
                ? `linear-gradient(135deg, ${C.gold}, ${C.goldLight})`
                : C.navBg,
              boxShadow: `0 6px 24px ${C.shadowLg}`,
              transition: 'transform 0.12s ease',
              cursor: 'pointer',
            }}
          >
            <span
              className="font-serif font-bold leading-none"
              style={{ fontSize: 52, color: '#fff', lineHeight: 1 }}
            >
              {toArabicNumerals(count)}
            </span>
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 }}>
              الهدف {toArabicNumerals(currentPhrase.target)}
            </span>
          </button>
        </div>

        {/* Done badge */}
        {isDone && (
          <div
            className="px-5 py-2 rounded-2xl mb-4 font-bold text-sm"
            style={{ background: `var(--ic-gold-18)`, color: C.gold }}
          >
            ✓ اكتملت التسبيحة
          </div>
        )}

        {/* Reset */}
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl transition-colors"
          style={{ background: C.ivoryDark, color: C.subtext, fontSize: 13 }}
        >
          <RotateCcw size={15} />
          تصفير العداد
        </button>
      </div>

      {/* Progress dots */}
      <div className="flex items-center gap-1.5 mt-6">
        {tasbeehPhrases.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className="rounded-full transition-all"
            style={{
              width: i === currentIndex ? 20 : 7,
              height: 7,
              background: i === currentIndex ? C.gold : `var(--ic-gold-40)`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
