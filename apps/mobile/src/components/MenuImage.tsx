import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import { SvgUri } from 'react-native-svg';
import { absoluteUrl } from '@/lib/env';
import { colors } from '@/lib/theme';

/** Placeholder SVG illustrations are rendered with react-native-svg; photos with Image. */
export function MenuImage({ url, size, style }: { url: string | null; size: number; style?: ViewStyle }) {
  const src = absoluteUrl(url);
  return (
    <View style={[styles.wrap, { width: size, height: size }, style]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {src && (src.endsWith('.svg') ? <SvgUri uri={src} width={size} height={size} /> : <Image source={{ uri: src }} style={{ width: size, height: size }} />)}
    </View>
  );
}

const styles = StyleSheet.create({ wrap: { backgroundColor: colors.cream[200], overflow: 'hidden', borderRadius: 16 } });
