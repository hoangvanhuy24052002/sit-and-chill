import AsyncStorage from '@react-native-async-storage/async-storage';
import { colors, fontSizes, minTouchTarget, radii, spacing, themes, type ThemeColors } from '@sitchill/ui';
import { createContext, createElement, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AccessibilityInfo, Appearance, StyleSheet } from 'react-native';

/** Font family names registered in app/_layout.tsx (Be Vietnam Pro + Baloo 2). */
export const font = {
  regular: 'BeVietnamPro_400Regular',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
  display: 'Baloo2_800ExtraBold',
};

export { colors, fontSizes, minTouchTarget, radii, spacing };
export type { ThemeColors };

export type ThemeMode = 'light' | 'night';
const KEY = 'sitchill.theme';

/**
 * Shared styles for one theme. Sizes follow the spec: body ≥ 17, prices 19 bold.
 * Text never sets allowFontScaling={false}, so the phone's font size setting applies.
 */
function makeStyles(c: ThemeColors, mode: ThemeMode) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.canvas },
    content: { padding: spacing[4], gap: spacing[4] },
    h1: { fontFamily: font.display, fontSize: fontSizes['3xl'], color: c.ink, lineHeight: 42 },
    h2: { fontFamily: font.display, fontSize: fontSizes['2xl'], color: c.ink, lineHeight: 34 },
    body: { fontFamily: font.regular, fontSize: fontSizes.base, color: c.ink, lineHeight: 25 },
    muted: { fontFamily: font.regular, fontSize: fontSizes.subtitle, color: c.muted, lineHeight: 22 },
    price: { fontFamily: font.bold, fontSize: fontSizes.price, color: c.ink },
    bold: { fontFamily: font.bold },
    card: {
      backgroundColor: c.surface,
      borderRadius: radii.lg,
      padding: spacing[4],
      gap: spacing[2],
      borderWidth: mode === 'night' ? 1 : 0,
      borderColor: c.line,
      shadowColor: colors.coffee[900],
      shadowOpacity: mode === 'night' ? 0 : 0.1,
      shadowRadius: 14,
      shadowOffset: { width: 0, height: 6 },
      elevation: mode === 'night' ? 0 : 3,
    },
    input: {
      minHeight: minTouchTarget + 4,
      borderWidth: 2,
      borderColor: c.line,
      borderRadius: radii.md,
      paddingHorizontal: spacing[3],
      backgroundColor: c.surface,
      fontFamily: font.regular,
      fontSize: fontSizes.base,
      color: c.ink,
    },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
    between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing[2] },
    error: { backgroundColor: c.primarySoft, color: c.primaryInk, padding: spacing[3], borderRadius: radii.md, fontFamily: font.semibold, fontSize: fontSizes.base },
  });
}

export type Styles = ReturnType<typeof makeStyles>;

const STYLES: Record<ThemeMode, Styles> = { light: makeStyles(themes.light, 'light'), night: makeStyles(themes.night, 'night') };

interface Theme {
  mode: ThemeMode;
  c: ThemeColors;
  s: Styles;
  setMode: (m: ThemeMode) => void;
}

const Ctx = createContext<Theme | null>(null);

/** Day / Night Chill. Starts from the phone's setting; the toggle in Account is remembered. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(Appearance.getColorScheme() === 'dark' ? 'night' : 'light');
  useEffect(() => {
    void AsyncStorage.getItem(KEY).then((v) => (v === 'light' || v === 'night') && setModeState(v));
  }, []);
  const value = useMemo<Theme>(
    () => ({
      mode,
      c: themes[mode],
      s: STYLES[mode],
      setMode: (m) => {
        setModeState(m);
        void AsyncStorage.setItem(KEY, m);
      },
    }),
    [mode],
  );
  return createElement(Ctx.Provider, { value }, children);
}

export function useTheme(): Theme {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme outside ThemeProvider');
  return ctx;
}

/** True when the OS "reduce motion" setting is on (animations are skipped). */
export function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}
