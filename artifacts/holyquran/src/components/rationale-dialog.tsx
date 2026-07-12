/**
 * Arabic-language permission rationale dialog.
 * Shown BEFORE the OS permission prompt to explain why the app needs access.
 * Matches the app's Islamic design language.
 */
import React from 'react';

interface RationaleDialogProps {
  open: boolean;
  icon: string;          // emoji or icon character
  title: string;         // Arabic title
  description: string;   // Arabic explanation
  allowLabel?: string;   // defaults to "السماح"
  denyLabel?: string;    // defaults to "ليس الآن"
  onAllow: () => void;
  onDeny: () => void;
}

export function RationaleDialog({
  open,
  icon,
  title,
  description,
  allowLabel = 'السماح',
  denyLabel = 'ليس الآن',
  onAllow,
  onDeny,
}: RationaleDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      dir="rtl"
      style={{ background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)' }}
      onClick={onDeny}
    >
      <div
        className="relative w-full max-w-sm mx-4 mb-6 sm:mb-0 rounded-3xl overflow-hidden"
        style={{
          background: 'var(--ic-card)',
          boxShadow: '0 20px 60px rgba(0,0,0,0.35)',
          fontFamily: "'Cairo', sans-serif",
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Decorative top bar */}
        <div style={{ height: 4, background: 'linear-gradient(90deg, var(--ic-gold), var(--ic-gold-light))' }} />

        <div className="px-6 py-6">
          {/* Icon */}
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4"
            style={{ background: 'var(--ic-gold-18)' }}
          >
            {icon}
          </div>

          {/* Title */}
          <h2
            className="text-center font-bold mb-2"
            style={{ fontSize: 18, color: 'var(--ic-text)', lineHeight: 1.4 }}
          >
            {title}
          </h2>

          {/* Description */}
          <p
            className="text-center mb-6 leading-relaxed"
            style={{ fontSize: 14, color: 'var(--ic-subtext)', lineHeight: 1.7 }}
          >
            {description}
          </p>

          {/* Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onAllow}
              className="w-full py-3.5 rounded-2xl font-bold transition-opacity active:opacity-80"
              style={{
                background: 'var(--ic-nav-bg)',
                color: '#fff',
                fontSize: 15,
              }}
            >
              {allowLabel}
            </button>
            <button
              onClick={onDeny}
              className="w-full py-3 rounded-2xl font-medium transition-opacity active:opacity-80"
              style={{
                background: 'var(--ic-ivory-dark)',
                color: 'var(--ic-subtext)',
                fontSize: 14,
              }}
            >
              {denyLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
