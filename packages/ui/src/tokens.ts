/**
 * Sit&Chill design tokens: the single source of truth for web (Tailwind v4
 * theme.css) and mobile (React Native). "Canada × Saigon": a Saigon sidewalk
 * café in Burnaby. Maple red is the main accent; Saigon warm tones (lantern
 * yellow/orange, coffee brown, condensed-milk cream) are the base; the BC
 * coast (Pacific teal, forest green, night blue) is the cool accent and the
 * "Night Chill" dark mode.
 */

export const colors = {
  coffee: {
    950: '#140D0A',
    900: '#2B1A12',
    800: '#3E2519',
    700: '#5A3825',
    600: '#6E4630',
    500: '#9C6B4A',
    300: '#C9A68A',
    100: '#EADBCB',
  },
  cream: {
    50: '#FFF8EC',
    100: '#FDF0D9',
    200: '#F7E4C4',
    300: '#EBD5B0',
  },
  /** Canadian maple-leaf red: the main brand accent. */
  maple: {
    800: '#8C1A12',
    700: '#AE2116',
    600: '#D52B1E',
    400: '#FF7A6B',
    100: '#FDE4E0',
  },
  /** BC coast: Pacific teal by day, deep night-blue by night. */
  pacific: {
    950: '#0A1820',
    900: '#10232C',
    850: '#162E38',
    800: '#1E3B47',
    700: '#0B4F5E',
    600: '#0E6377',
    400: '#5FCFDC',
    100: '#DCEFF1',
  },
  /** Forest green (BC mountains). */
  forest: {
    700: '#1F4D35',
    500: '#3E7D5A',
  },
  /** Plastic-stool red. */
  stoolRed: {
    700: '#9E1A15',
    600: '#C2261F',
    500: '#E23D3D',
    100: '#FDE2DE',
  },
  /** Electric blue (the other plastic stool). */
  electric: {
    700: '#123FB0',
    600: '#1A4FD6',
    500: '#3D6BFF',
    100: '#E0E8FF',
  },
  mango: {
    700: '#7A4E00',
    500: '#FFC233',
    300: '#FFD978',
    100: '#FFF1CC',
  },
  lotus: {
    700: '#A3184F',
    500: '#F06292',
    100: '#FDE3EE',
  },
  bamboo: {
    700: '#235C26',
    600: '#2E7031',
    500: '#4C9A4F',
    100: '#E1F2DC',
  },
  /** Saigon lantern gold and orange (glows). */
  lantern: {
    600: '#F08A24',
    500: '#F2B33D',
    300: '#F8D27F',
    100: '#FDF0CF',
  },
  /** Neon-sign accents for Night Chill. */
  neon: {
    red: '#FF6B6B',
    blue: '#5CC8FF',
    mango: '#FFD166',
    pink: '#FF8CC6',
    green: '#5BE38F',
  },
  white: '#FFFFFF',
} as const;

/** Semantic colours. Components use these names, never raw palette values. */
export interface ThemeColors {
  canvas: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  line: string;
  lineStrong: string;
  primary: string;
  primaryHover: string;
  onPrimary: string;
  primaryInk: string;
  primarySoft: string;
  blue: string;
  onBlue: string;
  blueInk: string;
  blueSoft: string;
  mango: string;
  onMango: string;
  mangoInk: string;
  mangoSoft: string;
  lotus: string;
  onLotus: string;
  lotusInk: string;
  lotusSoft: string;
  success: string;
  onSuccess: string;
  successInk: string;
  successSoft: string;
  inverse: string;
  onInverse: string;
  focus: string;
  glow: string;
}

export type ThemeName = 'light' | 'night';

export const themes: Record<ThemeName, ThemeColors> = {
  light: {
    canvas: colors.cream[50],
    surface: colors.white,
    surfaceAlt: colors.cream[100],
    ink: colors.coffee[900],
    muted: colors.coffee[600],
    line: colors.cream[300],
    lineStrong: colors.coffee[800],
    primary: colors.maple[600],
    primaryHover: colors.maple[700],
    onPrimary: colors.white,
    primaryInk: colors.maple[700],
    primarySoft: colors.maple[100],
    blue: colors.pacific[600],
    onBlue: colors.white,
    blueInk: colors.pacific[700],
    blueSoft: colors.pacific[100],
    mango: colors.lantern[500],
    onMango: colors.coffee[900],
    mangoInk: colors.mango[700],
    mangoSoft: colors.mango[100],
    lotus: colors.lotus[500],
    onLotus: colors.coffee[900],
    lotusInk: colors.lotus[700],
    lotusSoft: colors.lotus[100],
    success: colors.bamboo[600],
    onSuccess: colors.white,
    successInk: colors.bamboo[700],
    successSoft: colors.bamboo[100],
    inverse: colors.coffee[900],
    onInverse: colors.cream[50],
    focus: colors.pacific[600],
    glow: colors.lantern[500],
  },
  night: {
    canvas: colors.pacific[950],
    surface: colors.pacific[900],
    surfaceAlt: colors.pacific[850],
    ink: '#FDF3E3',
    muted: '#C3D3D2',
    line: colors.pacific[800],
    lineStrong: '#DCE8E6',
    primary: colors.maple[400],
    primaryHover: '#FF9A8E',
    onPrimary: colors.pacific[950],
    primaryInk: '#FF8D80',
    primarySoft: '#3B1C1E',
    blue: colors.pacific[400],
    onBlue: colors.pacific[950],
    blueInk: colors.pacific[400],
    blueSoft: '#0F3742',
    mango: colors.neon.mango,
    onMango: colors.pacific[950],
    mangoInk: colors.neon.mango,
    mangoSoft: '#382E12',
    lotus: colors.neon.pink,
    onLotus: colors.pacific[950],
    lotusInk: colors.neon.pink,
    lotusSoft: '#3B1A33',
    success: colors.neon.green,
    onSuccess: colors.pacific[950],
    successInk: colors.neon.green,
    successSoft: '#0F3322',
    inverse: '#FDF3E3',
    onInverse: colors.pacific[950],
    focus: colors.pacific[400],
    glow: colors.neon.mango,
  },
};

/** @deprecated Use `themes.light` (kept for the light theme defaults). */
export const semantic = themes.light;

export const fonts = {
  /** UI font with full Vietnamese diacritic support (đ, ư, ơ, ă, ê, ô). */
  sans: 'Be Vietnam Pro',
  /** Bold, friendly display font for headings; ships a Vietnamese subset. */
  display: 'Baloo 2',
} as const;

/** Spacing scale in px (4-pt grid). */
export const spacing = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const radii = {
  sm: 8,
  md: 14,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

/** Type scale in px, shared by web and mobile. */
export const fontSizes = {
  xs: 14,
  sm: 15,
  /** Body text: at least 17px. */
  base: 17,
  lg: 19,
  xl: 21,
  '2xl': 26,
  '3xl': 32,
  '4xl': 40,
  /** Menu card item name (20–22). */
  cardName: 21,
  /** Item details title (28–32). */
  itemTitle: 30,
  /** Prices (18–20, bold). */
  price: 19,
  /** Vietnamese (secondary) name (15–16). */
  subtitle: 16,
  /** Pickup number on the confirmation screen and staff board (≥ 72). */
  pickup: 88,
} as const;

export const shadows = {
  card: '0 2px 4px rgba(43, 26, 18, 0.06), 0 10px 28px rgba(43, 26, 18, 0.10)',
  pop: '0 4px 0 rgba(43, 26, 18, 0.18)',
  lantern: '0 0 28px 8px rgba(242, 179, 61, 0.55)',
  /** Maple-red sticker shadow under primary buttons. */
  maple: '0 4px 0 rgba(140, 26, 18, 0.45)',
} as const;

export const motion = {
  fast: 150,
  base: 250,
  slow: 600,
  drip: 1400,
} as const;

/** Minimum touch target (WCAG 2.5.5 / platform guidelines). */
export const minTouchTarget = 44;
