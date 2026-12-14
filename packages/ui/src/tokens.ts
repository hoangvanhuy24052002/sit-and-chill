/**
 * SIT&Chill design tokens — the single source of truth for web (Tailwind v4 theme.css)
 * and mobile (React Native StyleSheet). Inspired by Saigon sidewalk cafés:
 * roasted coffee, condensed-milk cream, lacquer red, plastic-stool red/blue,
 * bamboo green and Hội An lantern gold.
 */

export const colors = {
  coffee: {
    950: '#1E120C',
    900: '#2B1A12',
    800: '#3E2519',
    700: '#5A3825',
    600: '#6E4630',
    500: '#9C6B4A',
    300: '#C9A68A',
    100: '#EADBCB',
  },
  cream: {
    50: '#FFFBF3',
    100: '#FDF4E3',
    200: '#F7E6C8',
    300: '#EED6AC',
  },
  lacquer: {
    700: '#8E1D17',
    600: '#B3261E',
    500: '#D0392B',
    100: '#F9DEDA',
  },
  stoolRed: {
    600: '#C62F2F',
    500: '#E23D3D',
  },
  stoolBlue: {
    600: '#1D62B8',
    500: '#2F7BDB',
    100: '#DCE9FA',
  },
  bamboo: {
    700: '#2F5F2B',
    600: '#3B7536',
    500: '#5A9A4B',
    100: '#E3F0DA',
  },
  lantern: {
    500: '#F2B33D',
    300: '#F8D27F',
    100: '#FDF0CF',
  },
  white: '#FFFFFF',
} as const;

/** Semantic aliases used by components. */
export const semantic = {
  background: colors.cream[50],
  surface: colors.white,
  surfaceAlt: colors.cream[100],
  text: colors.coffee[900],
  textMuted: colors.coffee[600],
  border: colors.cream[300],
  primary: colors.lacquer[600],
  primaryHover: colors.lacquer[700],
  onPrimary: colors.white,
  accent: colors.stoolBlue[600],
  success: colors.bamboo[600],
  successSoft: colors.bamboo[100],
  warning: colors.lantern[500],
  danger: colors.lacquer[700],
  focus: colors.stoolBlue[500],
} as const;

export const fonts = {
  /** UI font — full Vietnamese diacritic support (đ, ư, ơ, ă, ê, ô). */
  sans: 'Be Vietnam Pro',
  /** Friendly display font for headings — also ships a Vietnamese subset. */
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
  sm: 6,
  md: 12,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const fontSizes = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 22,
  '2xl': 28,
  '3xl': 36,
  '4xl': 48,
  /** Pickup number on the confirmation screen and staff board. */
  pickup: 96,
} as const;

export const shadows = {
  card: '0 1px 2px rgba(43, 26, 18, 0.06), 0 4px 16px rgba(43, 26, 18, 0.08)',
  lantern: '0 0 24px 6px rgba(242, 179, 61, 0.55)',
} as const;

export const motion = {
  fast: 150,
  base: 250,
  slow: 600,
  drip: 1400,
} as const;

/** Minimum touch target (WCAG 2.5.5 / platform guidelines). */
export const minTouchTarget = 44;
