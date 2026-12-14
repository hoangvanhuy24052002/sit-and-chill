import { colors } from '@sitchill/ui';
import { Text, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { font, useTheme } from '@/lib/theme';

const LEAF =
  'M0-7 1.6-3.6 3.4-4.6 2.8-1 6-2.2 4.6 1 6.4 2 2.2 2.8 1 2.4.8 6h-1.6L-1 2.4l-1.2.4-4.2-.8 1.8-1-1.4-3.2 3.2 1.2-.6-3.6 1.8 1z';

/** Sit&Chill mark (same artwork as the web: stool + phin + maple-leaf steam). */
export function LogoMark({ size = 32 }: { size?: number }) {
  const cream = colors.cream[50];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect width="64" height="64" rx="16" fill={colors.maple[600]} />
      <Path d="M24 9.5c-2 2.2 2 4 0 6.5M40 9.5c-2 2.2 2 4 0 6.5" fill="none" stroke={colors.cream[100]} strokeWidth="2.2" strokeLinecap="round" opacity={0.75} />
      <Path transform="translate(32 12) scale(1.05)" d={LEAF} fill={colors.lantern[500]} />
      <Rect x="21" y="20" width="22" height="4.5" rx="2.25" fill={colors.cream[100]} />
      <Path d="M25 24.5h14l-.8 4.5H25.8z" fill={colors.cream[100]} />
      <Path d="M23.5 29h17l-2 9.5h-13z" fill={cream} />
      <Path d="M24.6 33h14.8l-1 5.5H25.6z" fill={colors.coffee[700]} />
      <Rect x="12" y="38.5" width="40" height="6.5" rx="3.25" fill={cream} />
      <Path d="M17 45h5.2l-2.6 12H14zM47 45h-5.2l2.6 12H50z" fill={cream} />
      <Rect x="19" y="50" width="26" height="3.2" rx="1.6" fill={cream} />
    </Svg>
  );
}

/** Header title: mark + "Sit&Chill" wordmark. */
export function LogoTitle() {
  const { c } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessible accessibilityRole="header" accessibilityLabel="Sit&Chill">
      <LogoMark size={32} />
      <Text style={{ fontFamily: font.display, fontSize: 24, color: c.ink }}>
        Sit<Text style={{ color: c.primaryInk }}>&amp;</Text>Chill
      </Text>
    </View>
  );
}
