/**
 * The text tone. The app has one look (Fase 6): dark, so this is always 'dark'. It stays as a
 * type because list colors still carry a light variant, until the components are redrawn.
 */
export type ColorScheme = 'light' | 'dark';

export type ThemeColors = {
  /** Background gradient, top to bottom: light gets deeper as you go down. */
  surfaceTop: string;
  surfaceBase: string;
  surfaceDeep: string;
  /** Wider screens: the content panel, a step above the window behind it. */
  panel: string;
  /** Solid surface for content (lists, cards). */
  surfaceRaised: string;
  /** Pressed / selected state on top of `surfaceRaised`. */
  surfacePressed: string;
  /** Translucent material for chrome (bars, sheets, floating controls). */
  glass: string;
  /** Used instead of `glass` when blur is unavailable or transparency is reduced. */
  glassFallback: string;
  glassBorder: string;
  scrim: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  separator: string;
  border: string;
  accent: string;
  accentPressed: string;
  accentSoft: string;
  onAccent: string;
  focusRing: string;
  priority: string;
  success: string;
  warning: string;
  error: string;
  info: string;
  caustic: string;
  waterline: string;
  shadow: string;
  /** Deep water: a dark, contrasting surface for navigation chrome in both themes. */
  deepTop: string;
  deepBottom: string;
  deepBorder: string;
  onDeep: string;
  onDeepSecondary: string;
  deepAccent: string;
  deepAccentSoft: string;
  onDeepAccent: string;
  /**
   * Selected: the chosen tab, segment or chip (Fase 6, the kit in the dark: a lighter graphite, the same everywhere),
   * with its text.
   */
  selected: string;
  onSelected: string;
  /** Energy: coral, the warm counterpart to the ocean. Reserved for the main action. */
  energy: string;
  energyPressed: string;
  onEnergy: string;
  /** The light the aquarium gives off: halos and particles around the tank. */
  lamp: string;
  /** Soft shadow under cards (they have no borders: depth comes from light and shadow). */
  cardShadow: string;
  cardShadowOpacity: number;
};

/**
 * The highlight the person picks in Personalizar (Fase 6, the kit in the dark): the koi's orange
 * or the creatures' sea green. It paints the main action, the active tab and the active item.
 */
export type AccentChoice = 'koi' | 'agua';
export const accentChoices: readonly AccentChoice[] = ['koi', 'agua'];

export const highlightColors: Record<
  AccentChoice,
  Pick<
    ThemeColors,
    'energy' | 'energyPressed' | 'onEnergy' | 'deepAccent' | 'deepAccentSoft' | 'onDeepAccent'
  >
> = {
  // The marks for "today", "now" and "done" follow the same color: one highlight in the app.
  koi: {
    energy: '#F26A12',
    energyPressed: '#FF8233',
    onEnergy: '#1A1410',
    deepAccent: '#F57A2A',
    deepAccentSoft: 'rgba(245, 122, 42, 0.16)',
    onDeepAccent: '#1A1410',
  },
  agua: {
    energy: '#2FBFAE',
    energyPressed: '#5AD0C2',
    onEnergy: '#06201E',
    deepAccent: '#3CC9B8',
    deepAccentSoft: 'rgba(60, 201, 184, 0.16)',
    onDeepAccent: '#06201E',
  },
};

/**
 * The one look of the app (Fase 6, from the owner's references): near-black, neutral graphite,
 * hairline borders, no glow. Color comes from the illustrations (regions, creatures), from the
 * data and from one highlight (above). Every text pair is checked in contrast.test.ts.
 */
export const appColors: ThemeColors = {
  surfaceTop: '#0C0D0E',
  surfaceBase: '#0A0B0C',
  surfaceDeep: '#070808',
  panel: '#0E1011',
  surfaceRaised: '#151718',
  surfacePressed: '#1D2022',
  glass: 'rgba(20, 22, 23, 0.86)',
  glassFallback: 'rgba(20, 22, 23, 0.98)',
  glassBorder: 'rgba(255, 255, 255, 0.07)',
  scrim: 'rgba(4, 5, 6, 0.62)',
  textPrimary: '#ECEDEE',
  textSecondary: '#B7BDC1',
  textTertiary: '#8F969C',
  separator: 'rgba(255, 255, 255, 0.07)',
  border: '#2B2F32',
  accent: '#4FC9B8',
  accentPressed: '#7AD9CC',
  accentSoft: 'rgba(79, 201, 184, 0.12)',
  onAccent: '#0B2A2E',
  focusRing: '#E6E8EA',
  priority: '#FF8A4C',
  success: '#6FD49B',
  warning: '#F4D47C',
  error: '#FF7B72',
  info: '#79B8F0',
  // The light on the water near the top of the screens: a faint, neutral shimmer.
  caustic: '#FFFFFF',
  waterline: 'rgba(255, 255, 255, 0.06)',
  shadow: '#000000',
  deepTop: '#0B0C0D',
  deepBottom: '#08090A',
  deepBorder: 'rgba(255, 255, 255, 0.07)',
  onDeep: '#ECEDEE',
  onDeepSecondary: '#B7BDC1',
  selected: '#24282B',
  onSelected: '#ECEDEE',
  ...highlightColors.koi,
  lamp: '#4FC9B8',
  cardShadow: '#000000',
  cardShadowOpacity: 0.45,
};

/** The bottom bar on phones: a grey piece, lighter than the near-black behind it. */
export const dock = {
  fill: '#363A3D',
  line: 'rgba(255, 255, 255, 0.08)',
  icon: '#D2D7DA',
  label: '#B0B6BA',
} as const;

/**
 * "Alto contraste" (an accessibility choice, not a theme): secondary and tertiary text close
 * to the primary, firmer separators and borders. Laid over the colors above.
 */
export const highContrastColors: Partial<ThemeColors> = {
  textSecondary: '#F2F4F5',
  textTertiary: '#DCE0E2',
  separator: 'rgba(255, 255, 255, 0.28)',
  border: '#6A7074',
  glassBorder: 'rgba(255, 255, 255, 0.36)',
};

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Mixes two `#RRGGBB` colors: `amount` 0 is `a`, 1 is `b`. */
export function mixHex(a: string, b: string, amount: number): string {
  const ca = channels(a);
  const cb = channels(b);
  return `#${ca
    .map((v, i) => Math.round(v + (cb[i]! - v) * amount))
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}
