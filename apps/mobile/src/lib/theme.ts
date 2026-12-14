import { colors, fontSizes, minTouchTarget, radii, semantic, spacing } from '@sitchill/ui';
import { StyleSheet } from 'react-native';

/** Font family names registered in app/_layout.tsx (Be Vietnam Pro + Baloo 2). */
export const font = {
  regular: 'BeVietnamPro_400Regular',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
  display: 'Baloo2_800ExtraBold',
};

export { colors, fontSizes, minTouchTarget, radii, semantic, spacing };

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: semantic.background },
  content: { padding: spacing[4], gap: spacing[4] },
  h1: { fontFamily: font.display, fontSize: fontSizes['3xl'], color: semantic.text, lineHeight: 44 },
  h2: { fontFamily: font.display, fontSize: fontSizes['2xl'], color: semantic.text, lineHeight: 36 },
  body: { fontFamily: font.regular, fontSize: fontSizes.base, color: semantic.text, lineHeight: 24 },
  muted: { fontFamily: font.regular, fontSize: fontSizes.sm, color: semantic.textMuted },
  bold: { fontFamily: font.bold },
  card: {
    backgroundColor: semantic.surface,
    borderRadius: radii.lg,
    padding: spacing[4],
    gap: spacing[2],
    shadowColor: colors.coffee[900],
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  input: {
    minHeight: minTouchTarget,
    borderWidth: 2,
    borderColor: colors.cream[300],
    borderRadius: radii.md,
    paddingHorizontal: spacing[3],
    backgroundColor: colors.white,
    fontFamily: font.regular,
    fontSize: fontSizes.base,
    color: semantic.text,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing[2] },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  error: { backgroundColor: colors.lacquer[100], color: colors.lacquer[700], padding: spacing[3], borderRadius: radii.md, fontFamily: font.semibold },
});
