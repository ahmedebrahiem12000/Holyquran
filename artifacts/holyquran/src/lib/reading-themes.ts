export interface ReadingTheme {
  id: string;
  name: string;
  headerBg: string;
  headerText: string;
  gold: string;
  goldLight: string;
  frameDark: string;
  outerBg: string;
  pageBg: string;
  textColor: string;
  activeBg: string;
  selectBg: string;
  swatch: string;
}

export const READING_THEMES: Record<string, ReadingTheme> = {
  gold: {
    id: 'gold',
    name: 'ذهبي كلاسيكي',
    headerBg: '#3D2510',
    headerText: '#F5EFE4',
    gold: '#B7793A',
    goldLight: '#D4A05A',
    frameDark: '#5C3A1A',
    outerBg: '#F5EFE4',
    pageBg: '#FBF6EC',
    textColor: '#2C1A0E',
    activeBg: 'rgba(183,121,58,0.28)',
    selectBg: 'rgba(183,121,58,0.18)',
    swatch: '#B7793A',
  },
  emerald: {
    id: 'emerald',
    name: 'أخضر زمردي',
    headerBg: '#1F4A28',
    headerText: '#EAF3E8',
    gold: '#3E8E4F',
    goldLight: '#5DAE6C',
    frameDark: '#255C31',
    outerBg: '#EAF3E8',
    pageBg: '#F2F7F0',
    textColor: '#1B3A1F',
    activeBg: 'rgba(62,142,79,0.28)',
    selectBg: 'rgba(62,142,79,0.18)',
    swatch: '#3E8E4F',
  },
  azure: {
    id: 'azure',
    name: 'أزرق سماوي',
    headerBg: '#1C3A56',
    headerText: '#E6EEF6',
    gold: '#3D77A6',
    goldLight: '#5E97C4',
    frameDark: '#254A6B',
    outerBg: '#E6EEF6',
    pageBg: '#EEF3F8',
    textColor: '#152A3D',
    activeBg: 'rgba(61,119,166,0.28)',
    selectBg: 'rgba(61,119,166,0.18)',
    swatch: '#3D77A6',
  },
  amethyst: {
    id: 'amethyst',
    name: 'بنفسجي',
    headerBg: '#3E2A5C',
    headerText: '#EFE6F5',
    gold: '#7A5A9E',
    goldLight: '#9779BC',
    frameDark: '#4C3570',
    outerBg: '#EFE6F5',
    pageBg: '#F5F0F8',
    textColor: '#33204A',
    activeBg: 'rgba(122,90,158,0.28)',
    selectBg: 'rgba(122,90,158,0.18)',
    swatch: '#7A5A9E',
  },
  slate: {
    id: 'slate',
    name: 'رمادي أنيق',
    headerBg: '#3A3A38',
    headerText: '#F4F4F2',
    gold: '#8A8178',
    goldLight: '#A89F94',
    frameDark: '#4A4A46',
    outerBg: '#ECECE9',
    pageBg: '#F4F4F2',
    textColor: '#2A2A28',
    activeBg: 'rgba(138,129,120,0.28)',
    selectBg: 'rgba(138,129,120,0.18)',
    swatch: '#8A8178',
  },
  night: {
    id: 'night',
    name: 'داكن مريح للعين',
    headerBg: '#000000',
    headerText: '#E8DFCF',
    gold: '#C79A54',
    goldLight: '#DDB878',
    frameDark: '#0F0E0C',
    outerBg: '#0F0E0C',
    pageBg: '#1A1815',
    textColor: '#E8DFCF',
    activeBg: 'rgba(199,154,84,0.30)',
    selectBg: 'rgba(199,154,84,0.20)',
    swatch: '#1A1815',
  },
};

export const READING_THEME_ORDER = ['gold', 'emerald', 'azure', 'amethyst', 'slate', 'night'];

export function getReadingTheme(id: string | undefined | null): ReadingTheme {
  return (id && READING_THEMES[id]) || READING_THEMES.gold;
}

/* ── Subtext per theme ───────────────────────────────────────────────────── */
const THEME_SUBTEXT: Record<string, string> = {
  gold:      '#8C6848',
  emerald:   '#4E8A62',
  azure:     '#6B8299',
  amethyst:  '#8A72AA',
  slate:     '#8A8178',
  night:     '#9A8E7E',
};

/* ── hex → HSL string ────────────────────────────────────────────────────── */
function hexToHslStr(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/* ── alpha variants ──────────────────────────────────────────────────────── */
const ALPHA_STEPS: Array<[string, number]> = [
  ['--ic-gold-08', 0.031], ['--ic-gold-10', 0.063], ['--ic-gold-12', 0.071],
  ['--ic-gold-14', 0.078], ['--ic-gold-15', 0.082], ['--ic-gold-18', 0.094],
  ['--ic-gold-20', 0.125], ['--ic-gold-22', 0.133], ['--ic-gold-25', 0.145],
  ['--ic-gold-28', 0.157], ['--ic-gold-30', 0.188], ['--ic-gold-33', 0.200],
  ['--ic-gold-40', 0.251], ['--ic-gold-50', 0.314], ['--ic-gold-55', 0.333],
];

/* ── Apply a theme to :root CSS variables ─────────────────────────────────
   Call this whenever readingTheme changes (App.tsx ThemeSync component).    */
export function applyThemeGlobally(theme: ReadingTheme): void {
  const el = document.documentElement;

  const hR = parseInt(theme.headerBg.slice(1, 3), 16);
  const hG = parseInt(theme.headerBg.slice(3, 5), 16);
  const hB = parseInt(theme.headerBg.slice(5, 7), 16);

  const gR = parseInt(theme.gold.slice(1, 3), 16);
  const gG = parseInt(theme.gold.slice(3, 5), 16);
  const gB = parseInt(theme.gold.slice(5, 7), 16);

  const isNight = theme.id === 'night';

  /* ── core --ic-* tokens ─────────────────────────────────────────────── */
  el.style.setProperty('--ic-gold',        theme.gold);
  el.style.setProperty('--ic-gold-light',  theme.goldLight);
  el.style.setProperty('--ic-brown-dark',  theme.headerBg);
  el.style.setProperty('--ic-brown-mid',   theme.frameDark);
  el.style.setProperty('--ic-nav-bg',      theme.headerBg);
  el.style.setProperty('--ic-ivory',       theme.outerBg);
  el.style.setProperty('--ic-ivory-dark',  theme.pageBg);
  el.style.setProperty('--ic-ivory-deep',  isNight ? '#252017' : theme.outerBg);
  el.style.setProperty('--ic-text',        theme.textColor);
  el.style.setProperty('--ic-subtext',     THEME_SUBTEXT[theme.id] ?? '#888888');
  el.style.setProperty('--ic-card',        isNight ? '#1A1815' : '#FFFFFF');
  el.style.setProperty('--ic-shadow',      `rgba(${hR},${hG},${hB},0.10)`);
  el.style.setProperty('--ic-shadow-lg',   `rgba(${hR},${hG},${hB},0.18)`);
  el.style.setProperty('--ic-border',      `rgba(${hR},${hG},${hB},0.13)`);
  el.style.setProperty('--ic-hero-bg',     `linear-gradient(135deg, ${theme.pageBg} 0%, ${theme.outerBg} 45%, transparent 100%)`);
  el.style.setProperty('--ic-hero-overlay',`linear-gradient(to left, transparent 30%, ${theme.outerBg}EB 65%)`);

  /* ── gold alpha variants ─────────────────────────────────────────────── */
  for (const [prop, alpha] of ALPHA_STEPS) {
    el.style.setProperty(prop, `rgba(${gR},${gG},${gB},${alpha})`);
  }

  /* ── Tailwind design-system tokens (primary / accent / ring) ─────────── */
  const hsl = hexToHslStr(theme.gold);
  el.style.setProperty('--primary',          hsl);
  el.style.setProperty('--accent',           hsl);
  el.style.setProperty('--ring',             hsl);
  el.style.setProperty('--chart-1',          hsl);
  el.style.setProperty('--sidebar-primary',  hsl);
  el.style.setProperty('--sidebar-ring',     hsl);

  /* ── For night theme, also flip page background tokens ──────────────── */
  if (isNight) {
    el.style.setProperty('--background', '25 10% 8%');
    el.style.setProperty('--foreground', '40 20% 88%');
    el.style.setProperty('--card',       '25 12% 12%');
  } else {
    el.style.removeProperty('--background');
    el.style.removeProperty('--foreground');
    el.style.removeProperty('--card');
  }
}
