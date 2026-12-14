import { formatCAD, formatRate } from '@sitchill/core';
import { Text, View } from 'react-native';
import { useI18n } from '@/lib/i18n';
import { useTheme } from '@/lib/theme';

export function Totals({ subtotalCents, taxes, totalCents }: { subtotalCents: number; taxes: { code: string; rateBps: number; amountCents: number }[]; totalCents: number }) {
  const { t, locale } = useI18n();
  const { s } = useTheme();
  return (
    <View style={{ gap: 4 }}>
      <View style={s.between}>
        <Text style={s.body}>{t('order.subtotal')}</Text>
        <Text style={s.body}>{formatCAD(subtotalCents, locale)}</Text>
      </View>
      {taxes.map((x) => (
        <View key={x.code} style={s.between}>
          <Text style={s.muted}>{t('order.tax', { name: x.code, rate: formatRate(x.rateBps, locale) })}</Text>
          <Text style={s.muted}>{formatCAD(x.amountCents, locale)}</Text>
        </View>
      ))}
      <View style={s.between}>
        <Text style={s.price}>{t('order.total')}</Text>
        <Text style={s.price}>{formatCAD(totalCents, locale)}</Text>
      </View>
    </View>
  );
}
