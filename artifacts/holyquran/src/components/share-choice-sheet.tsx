import React from 'react';
import { FileText, ImageIcon, X } from 'lucide-react';

/* ── Design tokens (mirrors ayah-action-menu.tsx) ─────────────────────── */
const C = {
  gold:    'var(--ic-gold)',
  navBg:   'var(--ic-nav-bg)',
  ivory:   'var(--ic-ivory)',
  text:    'var(--ic-text)',
  subtext: 'var(--ic-subtext)',
  shadow:  'var(--ic-shadow-lg)',
  card:    'var(--ic-card)',
};

interface Props {
  title?: string;
  busy?: boolean;
  onShareText: () => void;
  onShareImage: () => void;
  onClose: () => void;
}

/* Small popup offering a choice between sharing as plain text or as a
   real screenshot image of the page. Used for both per-ayah share and
   page-level share entry points. */
export default function ShareChoiceSheet({
  title = 'اختر طريقة المشاركة',
  busy = false,
  onShareText,
  onShareImage,
  onClose,
}: Props) {
  return (
    <>
      <div
        className="fixed inset-0 z-40"
        style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(2px)' }}
        onClick={onClose}
      />
      <div
        className="fixed z-50 rounded-3xl overflow-hidden"
        style={{
          left: '50%', top: '50%',
          transform: 'translate(-50%, -50%)',
          width: 290,
          background: C.card,
          boxShadow: `0 10px 48px ${C.shadow}`,
        }}
        onClick={e => e.stopPropagation()}
      >
        <div
          className="flex items-center justify-between px-4 py-3.5"
          style={{ background: C.navBg }}
        >
          <span
            className="font-bold text-sm"
            style={{ color: '#fff', fontFamily: "'Cairo', sans-serif" }}
          >
            {title}
          </span>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.12)', color: 'rgba(255,255,255,0.7)' }}
          >
            <X size={14} />
          </button>
        </div>

        <div className="p-3 flex gap-3">
          <button
            disabled={busy}
            onClick={onShareText}
            className="flex-1 flex flex-col items-center gap-2 py-4 rounded-2xl transition-all active:scale-[0.97]"
            style={{ background: `var(--ic-gold-12)`, opacity: busy ? 0.6 : 1 }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `var(--ic-gold-22)` }}
            >
              <FileText size={19} style={{ color: C.gold }} />
            </div>
            <span
              className="font-semibold"
              style={{ fontSize: 13, color: C.text, fontFamily: "'Cairo', sans-serif" }}
            >
              مشاركة كنص
            </span>
          </button>

          <button
            disabled={busy}
            onClick={onShareImage}
            className="flex-1 flex flex-col items-center gap-2 py-4 rounded-2xl transition-all active:scale-[0.97]"
            style={{ background: `var(--ic-gold-12)`, opacity: busy ? 0.6 : 1 }}
          >
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: `var(--ic-gold-22)` }}
            >
              <ImageIcon size={19} style={{ color: C.gold }} />
            </div>
            <span
              className="font-semibold"
              style={{ fontSize: 13, color: C.text, fontFamily: "'Cairo', sans-serif" }}
            >
              {busy ? 'جاري التحضير…' : 'مشاركة كصورة'}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
