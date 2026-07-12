import React, { useState } from 'react';
import { azkarData } from '@/lib/data';
import { RotateCcw, ChevronLeft, Sun, Moon, BookOpen, Sparkles, Bell, BellOff } from 'lucide-react';
import { toArabicNumerals } from '@/lib/hijri';
import { useAppStore } from '@/lib/store';
import { RationaleDialog } from '@/components/rationale-dialog';
import {
  checkNotificationPermission,
  requestNotificationPermission,
  scheduleAzkarReminders,
} from '@/lib/notifications';

/* ── أفضل الأدعية من القرآن والسنة ─────────────────────────────────────── */
const BEST_DUAS = [
  {
    text: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    source: 'سورة البقرة — ٢٠١',
    label: 'دعاء الدنيا والآخرة',
    color: '#7C5C3E',
    bg: '#FDF6EC',
    isQuran: true,
  },
  {
    text: 'لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    source: 'سورة الأنبياء — ٨٧',
    label: 'دعاء يونس ﷺ',
    color: '#3E6B7C',
    bg: '#EDF6FD',
    isQuran: true,
  },
  {
    text: 'رَبِّ اشْرَحْ لِي صَدْرِي وَيَسِّرْ لِي أَمْرِي وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي يَفْقَهُوا قَوْلِي',
    source: 'سورة طه — ٢٥–٢٨',
    label: 'دعاء موسى ﷺ',
    color: '#4E7C3E',
    bg: '#EDF8ED',
    isQuran: true,
  },
  {
    text: 'رَبِّ إِنِّي مَسَّنِيَ الضُّرُّ وَأَنتَ أَرْحَمُ الرَّاحِمِينَ',
    source: 'سورة الأنبياء — ٨٣',
    label: 'دعاء أيوب ﷺ',
    color: '#7C3E6B',
    bg: '#FDEDF6',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِن لَّدُنكَ رَحْمَةً إِنَّكَ أَنتَ الْوَهَّابُ',
    source: 'سورة آل عمران — ٨',
    label: 'دعاء الثبات على الهداية',
    color: '#6B3E7C',
    bg: '#F4EDF8',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا',
    source: 'سورة الفرقان — ٧٤',
    label: 'دعاء الذرية الصالحة',
    color: '#7C6B3E',
    bg: '#F8F4ED',
    isQuran: true,
  },
  {
    text: 'رَبِّ زِدْنِي عِلْمًا',
    source: 'سورة طه — ١١٤',
    label: 'دعاء العلم',
    color: '#5C7C3E',
    bg: '#F4F8ED',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ',
    source: 'سورة إبراهيم — ٤١',
    label: 'دعاء المغفرة للوالدين',
    color: '#7C4A3E',
    bg: '#F8F0ED',
    isQuran: true,
  },
  {
    text: 'رَبِّ أَوْزِعْنِي أَنْ أَشْكُرَ نِعْمَتَكَ الَّتِي أَنْعَمْتَ عَلَيَّ وَعَلَىٰ وَالِدَيَّ وَأَنْ أَعْمَلَ صَالِحًا تَرْضَاهُ وَأَدْخِلْنِي بِرَحْمَتِكَ فِي عِبَادِكَ الصَّالِحِينَ',
    source: 'سورة النمل — ١٩',
    label: 'دعاء سليمان ﷺ',
    color: '#3E6B7C',
    bg: '#EDF5F8',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا إِنَّنَا آمَنَّا فَاغْفِرْ لَنَا ذُنُوبَنَا وَقِنَا عَذَابَ النَّارِ',
    source: 'سورة آل عمران — ١٦',
    label: 'دعاء المؤمنين',
    color: '#7C3E5C',
    bg: '#F8EDF4',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا أَفْرِغْ عَلَيْنَا صَبْرًا وَتَوَفَّنَا مُسْلِمِينَ',
    source: 'سورة الأعراف — ١٢٦',
    label: 'دعاء الصبر والثبات',
    color: '#4E5C7C',
    bg: '#EDEEF8',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا لَا تَجْعَلْنَا فِتْنَةً لِّلَّذِينَ كَفَرُوا وَاغْفِرْ لَنَا رَبَّنَا إِنَّكَ أَنتَ الْعَزِيزُ الْحَكِيمُ',
    source: 'سورة الممتحنة — ٥',
    label: 'دعاء إبراهيم وأصحابه ﷺ',
    color: '#7C5C3E',
    bg: '#F8F4ED',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا اكْشِفْ عَنَّا الْعَذَابَ إِنَّا مُؤْمِنُونَ',
    source: 'سورة الدخان — ١٢',
    label: 'دعاء كشف البلاء',
    color: '#6B7C3E',
    bg: '#F4F8ED',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا هَبْ لَنَا مِن لَّدُنكَ رَحْمَةً وَهَيِّئْ لَنَا مِنْ أَمْرِنَا رَشَدًا',
    source: 'سورة الكهف — ١٠',
    label: 'دعاء أصحاب الكهف',
    color: '#3E7C6B',
    bg: '#EDF8F5',
    isQuran: true,
  },
  {
    text: 'رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي',
    source: 'سورة القصص — ١٦',
    label: 'دعاء موسى ﷺ — التوبة',
    color: '#7C6B3E',
    bg: '#F8F5ED',
    isQuran: true,
  },
  {
    text: 'رَبِّ أَعُوذُ بِكَ مِنْ هَمَزَاتِ الشَّيَاطِينِ وَأَعُوذُ بِكَ رَبِّ أَن يَحْضُرُونِ',
    source: 'سورة المؤمنون — ٩٧–٩٨',
    label: 'دعاء الاستعاذة من الشيطان',
    color: '#5C3E7C',
    bg: '#F4EDF8',
    isQuran: true,
  },
  {
    text: 'رَبِّ نَجِّنِي مِنَ الْقَوْمِ الظَّالِمِينَ',
    source: 'سورة القصص — ٢١',
    label: 'دعاء النجاة من الظلم',
    color: '#7C3E3E',
    bg: '#F8EDED',
    isQuran: true,
  },
  {
    text: 'رَبِّ انصُرْنِي عَلَى الْقَوْمِ الْمُفْسِدِينَ',
    source: 'سورة العنكبوت — ٣٠',
    label: 'دعاء لوط ﷺ',
    color: '#3E4E7C',
    bg: '#EDEEF8',
    isQuran: true,
  },
  {
    text: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    source: 'سورة آل عمران — ١٧٣',
    label: 'دعاء التوكل على الله',
    color: '#7C3E4E',
    bg: '#F8EDEE',
    isQuran: true,
  },
  {
    text: 'رَبَّنَا اغْفِرْ لَنَا وَلِإِخْوَانِنَا الَّذِينَ سَبَقُونَا بِالْإِيمَانِ',
    source: 'سورة الحشر — ١٠',
    label: 'دعاء المحبة للمؤمنين',
    color: '#3E7C4E',
    bg: '#EDF8EF',
    isQuran: true,
  },
  {
    text: 'رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِن ذُرِّيَّتِي رَبَّنَا وَتَقَبَّلْ دُعَاءِ',
    source: 'سورة إبراهيم — ٤٠',
    label: 'دعاء إبراهيم ﷺ للذرية',
    color: '#5C7C4E',
    bg: '#F4F8ED',
    isQuran: true,
  },
  {
    text: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    source: 'رواه أبو داود — حديث صحيح',
    label: 'دعاء تعليم النبي ﷺ لمعاذ',
    color: '#3E7C5C',
    bg: '#EDF8F4',
    isQuran: false,
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الهَمِّ وَالحَزَنِ، وَأَعُوذُ بِكَ مِنَ العَجْزِ وَالكَسَلِ، وَأَعُوذُ بِكَ مِنَ الجُبْنِ وَالبُخْلِ، وَأَعُوذُ بِكَ مِنَ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ',
    source: 'رواه البخاري',
    label: 'دعاء الغم والهموم',
    color: '#7C3E3E',
    bg: '#F8EDED',
    isQuran: false,
  },
  {
    text: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ',
    source: 'رواه ابن ماجه — حديث صحيح',
    label: 'أعظم ما يُسأل',
    color: '#3E5C7C',
    bg: '#EDF4F8',
    isQuran: false,
  },
];

/* ── Design tokens ─────────────────────────────────────────────────────────── */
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
  card:       'var(--ic-card)',
};

/* ── Circular progress indicator ─────────────────────────────────────────── */
function CircleProgress({ current, total, isDone }: { current: number; total: number; isDone: boolean }) {
  const r = 26;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(current / total, 1);
  const strokeColor = isDone ? C.gold : C.brownDark;

  return (
    <div className="relative shrink-0" style={{ width: 68, height: 68 }}>
      <svg width={68} height={68} viewBox="0 0 68 68">
        <circle cx={34} cy={34} r={r} fill="none" stroke={C.ivoryDark} strokeWidth={4} />
        <circle
          cx={34} cy={34} r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth={4}
          strokeDasharray={`${pct * circ} ${circ}`}
          strokeLinecap="round"
          transform="rotate(-90 34 34)"
          style={{ transition: 'stroke-dasharray 0.3s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-bold leading-none" style={{ fontSize: 16, color: isDone ? C.gold : C.text }}>
          {toArabicNumerals(current)}
        </span>
        <span style={{ fontSize: 10, color: C.subtext }}>/ {toArabicNumerals(total)}</span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════ */
export default function Azkar() {
  const [activeCategory, setActiveCategory] = useState(azkarData[0].category);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const { azkarReminderEnabled, setAzkarReminderEnabled } = useAppStore();
  const [showNotifRationale, setShowNotifRationale] = useState(false);

  const handleReminderToggle = async () => {
    if (!azkarReminderEnabled) {
      const perm = await checkNotificationPermission();
      if (perm !== 'granted') { setShowNotifRationale(true); return; }
    }
    const next = !azkarReminderEnabled;
    setAzkarReminderEnabled(next);
    scheduleAzkarReminders(next).catch(() => {});
  };

  const handleNotifAllow = async () => {
    const perm = await requestNotificationPermission();
    setShowNotifRationale(false);
    if (perm === 'granted') {
      setAzkarReminderEnabled(true);
      scheduleAzkarReminders(true).catch(() => {});
    }
  };

  const handleTap = (index: number, target: number) => {
    const key = `${activeCategory}-${index}`;
    const current = counts[key] || 0;
    if (current < target) {
      setCounts(prev => ({ ...prev, [key]: current + 1 }));
      if (window.navigator?.vibrate) window.navigator.vibrate(40);
    }
  };

  const handleReset = (index: number) => {
    const key = `${activeCategory}-${index}`;
    setCounts(prev => ({ ...prev, [key]: 0 }));
  };

  const activeItems = azkarData.find(c => c.category === activeCategory)?.items || [];

  return (
    <div dir="rtl" style={{ background: C.ivory, minHeight: '100vh', fontFamily: "'Cairo', sans-serif" }}>

      {/* ── Page header with mosque background ──────────────────────────── */}
      <div
        className="relative px-5 pt-5 pb-6"
        style={{
          background: `linear-gradient(to bottom, rgba(240,235,225,0.95), rgba(250,248,245,1))`,
        }}
      >
        {/* Faint mosque silhouette */}
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `url(/assets/bg_mosque_day.png)`,
            backgroundSize: 'cover',
            backgroundPosition: 'center top',
          }}
        />
        <div className="relative z-10">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="font-serif font-bold mb-0.5" style={{ fontSize: 30, color: C.text }}>
                الأذكار 🌿
              </h1>
              <p style={{ fontSize: 13, color: C.subtext }}>Daily Remembrances</p>
            </div>
            {/* Daily reminder toggle */}
            <button
              onClick={handleReminderToggle}
              className="flex items-center gap-2 px-3 py-2 rounded-2xl transition-all"
              style={{
                background: azkarReminderEnabled ? 'var(--ic-gold-18)' : 'rgba(0,0,0,0.06)',
                border: `1.5px solid ${azkarReminderEnabled ? 'var(--ic-gold-40)' : 'rgba(0,0,0,0.1)'}`,
              }}
              title={azkarReminderEnabled ? 'إيقاف التذكير اليومي' : 'تفعيل التذكير اليومي'}
            >
              {azkarReminderEnabled
                ? <Bell size={16} style={{ color: 'var(--ic-gold)' }} />
                : <BellOff size={16} style={{ color: C.subtext }} />}
              <span style={{ fontSize: 12, color: azkarReminderEnabled ? 'var(--ic-gold)' : C.subtext, fontFamily: "'Cairo', sans-serif", fontWeight: 600 }}>
                {azkarReminderEnabled ? 'تذكير فعّال' : 'تذكير يومي'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Notification rationale dialog */}
      <RationaleDialog
        open={showNotifRationale}
        icon="🌿"
        title="تفعيل تذكير الأذكار اليومية"
        description="سيُرسل التطبيق تذكيراً لأذكار الصباح (٦ صباحاً) وأذكار المساء (٥ مساءً) كل يوم. يمكنك إيقافه في أي وقت."
        allowLabel="تفعيل التذكير"
        onAllow={handleNotifAllow}
        onDeny={() => setShowNotifRationale(false)}
      />

      {/* ══════════════════════════════════════════════════════════════════
           أفضل الأدعية من القرآن والسنة
         ══════════════════════════════════════════════════════════════════ */}
      <div className="mb-5">
        {/* Section heading */}
        <div className="flex items-center gap-2 px-5 mb-3">
          <Sparkles size={15} style={{ color: C.gold }} />
          <h2 className="font-bold" style={{ fontSize: 15, color: C.text, fontFamily: "'Cairo', sans-serif" }}>
            أفضل الأدعية من القرآن والسنة
          </h2>
        </div>

        {/* Horizontal scroll cards */}
        <div
          className="flex gap-3 overflow-x-auto px-5 pb-2"
          style={{ scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch' } as React.CSSProperties}
        >
          {BEST_DUAS.map((dua, idx) => (
            <div
              key={idx}
              className="shrink-0 flex flex-col justify-between rounded-2xl p-4"
              style={{
                width: 230,
                minHeight: 170,
                background: dua.bg,
                border: `1.5px solid ${dua.color}22`,
                boxShadow: `0 3px 14px ${dua.color}18`,
              }}
            >
              {/* Badge */}
              <div className="flex items-center gap-1.5 mb-3">
                <div
                  className="flex items-center gap-1 px-2 py-0.5 rounded-full"
                  style={{ background: `${dua.color}18` }}
                >
                  {dua.isQuran
                    ? <BookOpen size={10} style={{ color: dua.color }} />
                    : <span style={{ fontSize: 10, color: dua.color }}>☀︎</span>}
                  <span style={{ fontSize: 10, color: dua.color, fontWeight: 700, fontFamily: "'Cairo', sans-serif" }}>
                    {dua.label}
                  </span>
                </div>
              </div>

              {/* Dua text */}
              <p
                className="flex-1 leading-loose mb-3"
                style={{
                  fontFamily: "'Amiri', serif",
                  fontSize: 15,
                  color: dua.color,
                  lineHeight: 1.85,
                  direction: 'rtl',
                }}
              >
                {dua.text}
              </p>

              {/* Source */}
              <p style={{ fontSize: 10, color: `${dua.color}99`, fontFamily: "'Cairo', sans-serif" }}>
                {dua.source}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Category tabs — pill style ───────────────────────────────────── */}
      <div className="px-4 mb-4">
        <div
          className="flex gap-2 overflow-x-auto pb-1"
          style={{ scrollbarWidth: 'none' }}
        >
          {azkarData.map((cat) => {
            const isActive = activeCategory === cat.category;
            /* Pick icon based on category name */
            const icon = cat.category.includes('صباح') ? <Sun size={14} />
                       : cat.category.includes('مساء') ? <Moon size={14} />
                       : null;
            return (
              <button
                key={cat.category}
                onClick={() => setActiveCategory(cat.category)}
                className="flex items-center gap-1.5 whitespace-nowrap px-5 py-2.5 rounded-2xl font-semibold transition-all shrink-0"
                style={{
                  background: isActive ? C.navBg : C.card,
                  color: isActive ? '#fff' : C.subtext,
                  fontSize: 13,
                  boxShadow: isActive ? `0 4px 14px ${C.shadow}` : `0 1px 6px ${C.shadow}`,
                  border: isActive ? 'none' : `1px solid rgba(61,119,166,0.15)`,
                }}
              >
                {icon}
                {cat.category}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Azkar list ───────────────────────────────────────────────────── */}
      <div className="px-4 space-y-3 pb-6">
        {activeItems.map((item, idx) => {
          const key = `${activeCategory}-${idx}`;
          const currentCount = counts[key] || 0;
          const isDone = currentCount >= item.count;

          return (
            <div
              key={idx}
              onClick={() => handleTap(idx, item.count)}
              role="button"
              tabIndex={0}
              className="flex items-center gap-4 px-4 py-4 cursor-pointer transition-all"
              style={{
                background: isDone ? `var(--ic-gold-10)` : C.card,
                borderRadius: 20,
                boxShadow: `0 2px 12px ${C.shadow}`,
                border: isDone ? `1.5px solid var(--ic-gold-40)` : '1.5px solid transparent',
                opacity: isDone ? 0.85 : 1,
              }}
            >
              {/* Circular progress */}
              <CircleProgress current={currentCount} total={item.count} isDone={isDone} />

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <p
                  className="font-serif leading-relaxed mb-1"
                  style={{ fontSize: 17, color: C.text, lineHeight: 1.7, fontFamily: "'Amiri', serif" }}
                >
                  {item.text}
                </p>
                {(item as any).fadl && (
                  <p className="mt-1 mb-0.5" style={{ fontSize: 11, color: C.gold, lineHeight: 1.5 }}>
                    ✨ {(item as any).fadl}
                  </p>
                )}
                {(item as any).source && (
                  <p style={{ fontSize: 10, color: C.subtext }}>رواه: {(item as any).source}</p>
                )}
              </div>

              {/* Arrow + reset */}
              <div className="flex flex-col items-center gap-2 shrink-0">
                <ChevronLeft size={18} style={{ color: C.subtext }} />
                <button
                  onClick={(e) => { e.stopPropagation(); handleReset(idx); }}
                  className="p-1 rounded-full transition-colors"
                  style={{ color: C.subtext }}
                >
                  <RotateCcw size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
