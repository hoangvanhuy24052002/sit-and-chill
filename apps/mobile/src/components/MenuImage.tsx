import { Image, View, type ViewStyle } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { absoluteUrl } from '@/lib/env';
import { radii, useTheme } from '@/lib/theme';

/** Placeholder SVG illustrations are rendered with react-native-svg; photos with Image. */
export function MenuImage({ url, size, style }: { url: string | null; size: number; style?: ViewStyle }) {
  const { c } = useTheme();
  const src = absoluteUrl(url);
  return (
    <View
      style={[{ width: size, height: size, backgroundColor: c.surfaceAlt, overflow: 'hidden', borderRadius: size > 120 ? radii.xl : radii.md }, style]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {src && (src.endsWith('.svg') ? <SvgUri uri={src} width={size} height={size} /> : <Image source={{ uri: src }} style={{ width: size, height: size }} />)}
    </View>
  );
}
